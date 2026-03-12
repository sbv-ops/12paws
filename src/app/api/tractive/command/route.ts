import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { liveTrackingOn, liveTrackingOff, ledOn, buzzerOn } from "@/lib/tractive";

// POST /api/tractive/command
// Body: { trackerId: string, command: "live_on" | "live_off" | "led_on" | "buzzer_on" }
export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get("tractive_access_token")?.value;

  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { trackerId, command } = await req.json();
  if (!trackerId || !command) {
    return NextResponse.json({ error: "trackerId and command required" }, { status: 400 });
  }

  try {
    let result;
    switch (command) {
      case "live_on":
        result = await liveTrackingOn(token, trackerId);
        break;
      case "live_off":
        result = await liveTrackingOff(token, trackerId);
        break;
      case "led_on":
        result = await ledOn(token, trackerId);
        break;
      case "buzzer_on":
        result = await buzzerOn(token, trackerId);
        break;
      default:
        return NextResponse.json({ error: `Unknown command: ${command}` }, { status: 400 });
    }
    return NextResponse.json({ success: true, result });
  } catch (err) {
    console.error("Tractive command error:", err);
    return NextResponse.json({ error: "Command failed" }, { status: 500 });
  }
}
