// ─── Whoop Types ─────────────────────────────────────────────────────────────

export interface WhoopRecovery {
  cycle_id: number;
  sleep_id: number;
  user_id: number;
  created_at: string;
  updated_at: string;
  score_state: string;
  score: {
    user_calibrating: boolean;
    recovery_score: number;
    resting_heart_rate: number;
    hrv_rmssd_milli: number;
    spo2_percentage: number;
    skin_temp_celsius: number;
  };
}

export interface WhoopSleep {
  id: number;
  user_id: number;
  created_at: string;
  updated_at: string;
  start: string;
  end: string;
  timezone_offset: string;
  nap: boolean;
  score_state: string;
  score: {
    stage_summary: {
      total_in_bed_time_milli: number;
      total_awake_time_milli: number;
      total_no_data_time_milli: number;
      total_light_sleep_time_milli: number;
      total_slow_wave_sleep_time_milli: number;
      total_rem_sleep_time_milli: number;
      sleep_cycle_count: number;
      disturbance_count: number;
    };
    sleep_needed: {
      baseline_milli: number;
      need_from_sleep_debt_milli: number;
      need_from_recent_strain_milli: number;
      need_from_recent_nap_milli: number;
    };
    respiratory_rate: number;
    sleep_performance_percentage: number;
    sleep_consistency_percentage: number;
    sleep_efficiency_percentage: number;
  };
}

export interface WhoopStrain {
  id: number;
  user_id: number;
  created_at: string;
  updated_at: string;
  start: string;
  end: string;
  score_state: string;
  score: {
    strain: number;
    kilojoule: number;
    average_heart_rate: number;
    max_heart_rate: number;
  };
}

export interface WhoopProfile {
  user_id: number;
  email: string;
  first_name: string;
  last_name: string;
}

// ─── Tractive Types ───────────────────────────────────────────────────────────

export interface TractiveTracker {
  _id: string;
  _type: string;
  _version: string;
}

export interface TractivePosition {
  latitude: number;
  longitude: number;
  accuracy: number;
  speed: number;
  course: number;
  altitude: number;
  time: number;
  sensor_used: string;
}

// Note: Tractive's unofficial API does not expose activity/sleep endpoints.
// Activity data is only available in the Tractive app. We track GPS + battery only.

export interface TractivePet {
  _id: string;
  name: string;
  pet_type: string;
  breed?: string;
  birthday?: string;
  gender?: string;
  profile_picture_url?: string;
  tracker_id?: string;
}

// ─── App Types ────────────────────────────────────────────────────────────────

export interface Dog {
  id: string;
  name: string;
  breed: string;
  emoji: string;
  tractiveId: string;
  position?: TractivePosition;
  batteryLevel?: number;
  batteryState?: string;
  lastSeen?: string;
  isOnline?: boolean;
  address?: { road?: string; city?: string; country?: string };
}

export interface HealthSnapshot {
  timestamp: string;
  user: {
    recovery: number;
    hrv: number;
    rhr: number;
    sleepPerformance: number;
    strain: number;
    sleepHours: number;
    spo2: number;
  };
  dogs: {
    id: string;
    name: string;
    position?: TractivePosition;
    batteryLevel: number;
    batteryState?: string;
    isOnline: boolean;
    address?: { road?: string; city?: string; country?: string };
  }[];
}

export interface WhoopTokens {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  token_type: string;
}

// TractiveTokens is now defined in lib/tractive.ts (re-exported from there)
