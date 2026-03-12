import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getLatestRecovery,
  getLatestSleep,
  getLatestStrain,
  millisToHours,
  refreshWhoopToken,
} from "@/lib/whoop";

export async function GET(req: NextRequest) {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get("whoop_access_token")?.value;
  const refreshToken = cookieStore.get("whoop_refresh_token")?.value;

  if (!accessToken && refreshToken) {
    try {
      const tokens = await refreshWhoopToken(refreshToken);
      accessToken = tokens.access_token;
      cookieStore.set("whoop_access_token", tokens.access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 30,
        path: "/",
      });
    } catch {
      return NextResponse.json({ error: "Token refresh failed" }, { status: 401 });
    }
  }

  if (!accessToken) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const [recovery, sleep, strain] = await Promise.all([
      getLatestRecovery(accessToken),
      getLatestSleep(accessToken),
      getLatestStrain(accessToken),
    ]);

    return NextResponse.json({
      recovery: recovery?.score?.recovery_score ?? 0,
      hrv: Math.round(recovery?.score?.hrv_rmssd_milli ?? 0),
      rhr: recovery?.score?.resting_heart_rate ?? 0,
      spo2: recovery?.score?.spo2_percentage ?? 0,
      sleepPerformance: sleep?.score?.sleep_performance_percentage ?? 0,
      sleepHours: millisToHours(sleep?.score?.stage_summary?.total_in_bed_time_milli ?? 0),
      strain: strain?.score?.strain ?? 0,
    });
  } catch (err) {
    console.error("Whoop snapshot error:", err);
    return NextResponse.json({ error: "Failed to fetch Whoop data" }, { status: 500 });
  }
}
