"use client";

import { HealthSnapshot } from "@/types";
import { getRecoveryColor } from "@/lib/whoop";
import { getBatteryColor } from "@/lib/tractive";

interface FamilyOverviewProps {
  snapshot: HealthSnapshot;
}

function ScorePill({ value, max = 100, color, label }: { value: number; max?: number; color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-[#1a1a2e] rounded-full h-2 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${Math.min((value / max) * 100, 100)}%`, background: color }}
        />
      </div>
      <span className="text-xs font-medium w-10 text-right" style={{ color }}>{value}</span>
    </div>
  );
}

export function FamilyOverview({ snapshot }: FamilyOverviewProps) {
  const { user, dogs } = snapshot;
  const onlineCount = dogs.filter((d) => d.isOnline).length;
  const avgBattery = Math.round(dogs.reduce((a, d) => a + d.batteryLevel, 0) / dogs.length);

  return (
    <div className="bg-[#0a0a18] border border-[#1e1e3a] rounded-3xl p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-white font-bold text-lg">Family Status</h2>
        <span className="text-xs text-gray-400">
          {onlineCount}/{dogs.length} online
        </span>
      </div>

      <div className="flex flex-col gap-3">
        {/* User recovery */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-300 font-medium flex items-center gap-2">
              <span>👤</span> You
            </span>
            <span className="text-xs text-gray-500">Recovery</span>
          </div>
          <ScorePill value={user.recovery} color={getRecoveryColor(user.recovery)} label={`${user.recovery}%`} />
        </div>

        {/* Dogs: battery level */}
        {dogs.map((dog) => (
          <div key={dog.id} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-300 font-medium flex items-center gap-2">
                <span>🐾</span> {dog.name}
                {!dog.isOnline && <span className="text-gray-600 text-xs">· offline</span>}
              </span>
              <span className="text-xs text-gray-500">Battery</span>
            </div>
            <ScorePill
              value={dog.batteryLevel}
              color={getBatteryColor(dog.batteryLevel)}
              label={`${dog.batteryLevel}%`}
            />
          </div>
        ))}

        {/* Avg battery summary */}
        <div className="pt-2 border-t border-[#1e1e3a] flex items-center justify-between text-xs text-gray-500">
          <span>Avg tracker battery</span>
          <span style={{ color: getBatteryColor(avgBattery) }} className="font-medium">{avgBattery}%</span>
        </div>
      </div>
    </div>
  );
}
