import { TractivePosition, TractivePet } from "@/types";

const TRACTIVE_BASE = "https://graph.tractive.com/4";
// Unofficial client ID from the community (github.com/FAXES/tractive)
const TRACTIVE_CLIENT_ID = "6536c228870a3c8857d452e8";

export interface TractiveTokens {
  access_token: string;
  user_id: string;
  expires_in: number;
  token_type: string;
}

export interface TractiveHardware {
  battery_level?: number;
  battery_state?: string;
  firmware_version?: string;
  model_number?: string;
  time?: number;
}

export interface TractiveLocationReport {
  _id: string;
  latlong: [number, number];
  accuracy: number;
  speed: number;
  course: number;
  altitude: number;
  time: number;
  sensor_used: string;
  pos_uncertainty?: number;
  address?: {
    road?: string;
    city?: string;
    country?: string;
  };
}

function makeHeaders(token?: string): Record<string, string> {
  return {
    "X-Tractive-Client": TRACTIVE_CLIENT_ID,
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function getTractiveToken(email: string, password: string): Promise<TractiveTokens> {
  const url = `${TRACTIVE_BASE}/auth/token?grant_type=tractive&platform_email=${encodeURIComponent(email)}&platform_token=${encodeURIComponent(password)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: makeHeaders(),
  });
  if (!res.ok) throw new Error(`Tractive auth failed: ${res.status}`);
  return res.json();
}

async function tractiveFetch<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${TRACTIVE_BASE}${path}`, {
    headers: makeHeaders(token),
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error(`Tractive API error ${res.status}: ${path}`);
  return res.json();
}

export async function getAllTrackers(token: string, userId: string) {
  return tractiveFetch<{ _id: string; _type: string }[]>(`/user/${userId}/trackers`, token);
}

export async function getPets(token: string, userId: string): Promise<TractivePet[]> {
  return tractiveFetch<TractivePet[]>(`/user/${userId}/trackable_objects`, token);
}

export async function getPet(token: string, petId: string): Promise<TractivePet> {
  const data = await tractiveFetch<{
    _id: string;
    details: {
      name: string;
      pet_type: string;
      breed?: string;
      birthday?: string;
      gender?: string;
      profile_picture_id?: string;
    };
    device_id?: string;
  }>(`/trackable_object/${petId}`, token);

  return {
    _id: data._id,
    name: data.details?.name ?? "Unknown",
    pet_type: data.details?.pet_type ?? "dog",
    breed: data.details?.breed,
    birthday: data.details?.birthday,
    gender: data.details?.gender,
    profile_picture_url: data.details?.profile_picture_id
      ? `${TRACTIVE_BASE}/media/resource/${data.details.profile_picture_id}.jpg`
      : undefined,
    tracker_id: data.device_id,
  };
}

export async function getTrackerLocation(
  token: string,
  trackerId: string
): Promise<TractiveLocationReport> {
  const data = await tractiveFetch<TractiveLocationReport>(
    `/device_pos_report/${trackerId}`,
    token
  );

  // Optional reverse geocode
  if (data.latlong?.[0] && data.latlong?.[1]) {
    try {
      const addressRes = await fetch(
        `${TRACTIVE_BASE}/platform/geo/address/location?latitude=${data.latlong[0]}&longitude=${data.latlong[1]}`,
        { headers: makeHeaders(token) }
      );
      if (addressRes.ok) data.address = await addressRes.json();
    } catch {
      // address is optional
    }
  }
  return data;
}

export function locationReportToPosition(report: TractiveLocationReport): TractivePosition {
  return {
    latitude: report.latlong?.[0] ?? 0,
    longitude: report.latlong?.[1] ?? 0,
    accuracy: report.accuracy ?? 0,
    speed: report.speed ?? 0,
    course: report.course ?? 0,
    altitude: report.altitude ?? 0,
    time: report.time ?? Date.now() / 1000,
    sensor_used: report.sensor_used ?? "GPS",
  };
}

export async function getTrackerHardware(
  token: string,
  trackerId: string
): Promise<TractiveHardware> {
  return tractiveFetch<TractiveHardware>(`/device_hw_report/${trackerId}`, token);
}

export async function getTrackerHistory(
  token: string,
  trackerId: string,
  from: number,
  to: number
): Promise<TractiveLocationReport[]> {
  // json_segments returns an array of segments; each segment is itself an array of positions
  const data = await tractiveFetch<TractiveLocationReport[][]>(
    `/tracker/${encodeURIComponent(trackerId)}/positions?time_from=${from}&time_to=${to}&format=json_segments`,
    token
  );
  return data?.[0] ?? [];
}

export async function getTracker(token: string, trackerId: string) {
  return tractiveFetch<{
    _id: string;
    _type: string;
    model_number?: string;
    firmware_version?: string;
  }>(`/tracker/${trackerId}`, token);
}

// ─── Commands ─────────────────────────────────────────────────────────────────

export async function liveTrackingOn(token: string, trackerId: string) {
  const res = await fetch(`${TRACTIVE_BASE}/tracker/${trackerId}/command/live_tracking/on`, {
    headers: makeHeaders(token),
  });
  return res.json();
}

export async function liveTrackingOff(token: string, trackerId: string) {
  const res = await fetch(`${TRACTIVE_BASE}/tracker/${trackerId}/command/live_tracking/off`, {
    headers: makeHeaders(token),
  });
  return res.json();
}

export async function ledOn(token: string, trackerId: string) {
  const res = await fetch(`${TRACTIVE_BASE}/tracker/${trackerId}/command/led_control/on`, {
    headers: makeHeaders(token),
  });
  return res.json();
}

export async function buzzerOn(token: string, trackerId: string) {
  const res = await fetch(`${TRACTIVE_BASE}/tracker/${trackerId}/command/buzzer_control/on`, {
    headers: makeHeaders(token),
  });
  return res.json();
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function getActivityColor(minutes: number, goal: number = 60): string {
  const pct = minutes / goal;
  if (pct >= 1) return "#00C853";
  if (pct >= 0.5) return "#FFD600";
  return "#FF6D00";
}

export function getBatteryColor(level: number): string {
  if (level > 50) return "#00C853";
  if (level > 20) return "#FFD600";
  return "#FF1744";
}
