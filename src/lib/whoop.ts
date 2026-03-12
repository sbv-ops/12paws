import { WhoopRecovery, WhoopSleep, WhoopStrain, WhoopProfile, WhoopTokens } from "@/types";

const WHOOP_BASE_URL = "https://api.prod.whoop.com/developer/v1";
const WHOOP_AUTH_URL = "https://api.prod.whoop.com/oauth/oauth2";

export function getWhoopAuthUrl(): string {
  const params = new URLSearchParams({
    client_id: process.env.WHOOP_CLIENT_ID!,
    redirect_uri: process.env.WHOOP_REDIRECT_URI!,
    response_type: "code",
    scope: "offline read:recovery read:sleep read:workout read:profile read:body_measurement",
  });
  return `${WHOOP_AUTH_URL}/auth?${params}`;
}

export async function exchangeWhoopCode(code: string): Promise<WhoopTokens> {
  const res = await fetch(`${WHOOP_AUTH_URL}/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: process.env.WHOOP_REDIRECT_URI!,
      client_id: process.env.WHOOP_CLIENT_ID!,
      client_secret: process.env.WHOOP_CLIENT_SECRET!,
    }),
  });
  if (!res.ok) throw new Error(`Whoop token exchange failed: ${res.status}`);
  const data = await res.json();
  return {
    ...data,
    expires_at: Date.now() + data.expires_in * 1000,
  };
}

export async function refreshWhoopToken(refresh_token: string): Promise<WhoopTokens> {
  const res = await fetch(`${WHOOP_AUTH_URL}/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token,
      client_id: process.env.WHOOP_CLIENT_ID!,
      client_secret: process.env.WHOOP_CLIENT_SECRET!,
    }),
  });
  if (!res.ok) throw new Error(`Whoop token refresh failed: ${res.status}`);
  const data = await res.json();
  return { ...data, expires_at: Date.now() + data.expires_in * 1000 };
}

async function whoopFetch<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${WHOOP_BASE_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate: 300 },
  });
  if (!res.ok) throw new Error(`Whoop API error ${res.status}: ${path}`);
  return res.json();
}

export async function getWhoopProfile(token: string): Promise<WhoopProfile> {
  return whoopFetch<WhoopProfile>("/user/profile/basic", token);
}

export async function getLatestRecovery(token: string): Promise<WhoopRecovery | null> {
  const data = await whoopFetch<{ records: WhoopRecovery[] }>(
    "/recovery?limit=1&nextToken=",
    token
  );
  return data.records?.[0] ?? null;
}

export async function getLatestSleep(token: string): Promise<WhoopSleep | null> {
  const data = await whoopFetch<{ records: WhoopSleep[] }>(
    "/sleep?limit=1&nextToken=",
    token
  );
  return data.records?.[0] ?? null;
}

export async function getLatestStrain(token: string): Promise<WhoopStrain | null> {
  const data = await whoopFetch<{ records: WhoopStrain[] }>(
    "/cycle?limit=1&nextToken=",
    token
  );
  return data.records?.[0] ?? null;
}

export function getRecoveryColor(score: number): string {
  if (score >= 67) return "#00C853"; // green
  if (score >= 34) return "#FFD600"; // yellow
  return "#FF1744"; // red
}

export function getRecoveryLabel(score: number): string {
  if (score >= 67) return "Recovered";
  if (score >= 34) return "Moderate";
  return "Low";
}

export function millisToHours(ms: number): number {
  return Math.round((ms / 3600000) * 10) / 10;
}
