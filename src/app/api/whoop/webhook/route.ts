import { NextRequest, NextResponse } from "next/server";

// Whoop V2 webhook event types
type WhoopEventType =
  | "updatedRecovery"
  | "updatedSleep"
  | "updatedWorkout"
  | "updatedBodyMeasurement"
  | "deletedRecovery"
  | "deletedSleep"
  | "deletedWorkout";

interface WhoopWebhookPayload {
  user_id: number;
  event: WhoopEventType;
  id: number; // ID of the updated record
}

// In-memory store for the latest webhook events (per event type).
// In production with multiple instances, swap this for Vercel KV / Redis.
const latestEvents: Partial<Record<WhoopEventType, WhoopWebhookPayload & { received_at: string }>> = {};

export async function POST(req: NextRequest) {
  let payload: WhoopWebhookPayload;

  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!payload.event || !payload.user_id) {
    return NextResponse.json({ error: "Missing event or user_id" }, { status: 400 });
  }

  // Store latest event so the snapshot route can check what changed
  latestEvents[payload.event] = {
    ...payload,
    received_at: new Date().toISOString(),
  };

  console.log(`[12paws webhook] ${payload.event} for user ${payload.user_id}, id=${payload.id}`);

  // Whoop expects a 200 quickly, otherwise it will retry
  return NextResponse.json({ ok: true }, { status: 200 });
}

// GET so you can inspect latest events during dev
export async function GET() {
  return NextResponse.json({ events: latestEvents });
}
