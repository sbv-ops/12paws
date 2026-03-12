import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getAllTrackers,
  getPets,
  getTrackerLocation,
  getTrackerHardware,
  locationReportToPosition,
} from "@/lib/tractive";

export async function GET(req: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get("tractive_access_token")?.value;
  const userId = cookieStore.get("tractive_user_id")?.value;

  if (!token || !userId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    // Fetch pets (trackable_objects) and trackers in parallel
    const [trackers, pets] = await Promise.all([
      getAllTrackers(token, userId),
      getPets(token, userId).catch(() => []),
    ]);

    const dogData = await Promise.all(
      trackers.map(async (tracker) => {
        const [locationResult, hardwareResult] = await Promise.allSettled([
          getTrackerLocation(token, tracker._id),
          getTrackerHardware(token, tracker._id),
        ]);

        const locationReport =
          locationResult.status === "fulfilled" ? locationResult.value : null;
        const hardware =
          hardwareResult.status === "fulfilled" ? hardwareResult.value : null;

        // Match pet by tracker_id
        const pet = Array.isArray(pets)
          ? pets.find((p: { tracker_id?: string }) => p.tracker_id === tracker._id)
          : null;

        return {
          trackerId: tracker._id,
          petId: pet?._id ?? null,
          petName: pet?.name ?? null,
          petType: pet?.pet_type ?? null,
          petBreed: pet?.breed ?? null,
          petProfilePicture: pet?.profile_picture_url ?? null,
          position: locationReport ? locationReportToPosition(locationReport) : null,
          address: locationReport?.address ?? null,
          batteryLevel: hardware?.battery_level ?? null,
          batteryState: hardware?.battery_state ?? null,
          lastUpdate: locationReport?.time
            ? new Date(locationReport.time * 1000).toISOString()
            : null,
        };
      })
    );

    return NextResponse.json({ trackers: dogData });
  } catch (err) {
    console.error("Tractive snapshot error:", err);
    return NextResponse.json({ error: "Failed to fetch Tractive data" }, { status: 500 });
  }
}
