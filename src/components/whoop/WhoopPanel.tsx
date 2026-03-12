"use client";

import { HealthSnapshot } from "@/types";
import { RadialProgress } from "@/components/shared/RadialProgress";
import { MetricCard } from "@/components/shared/MetricCard";
import { getRecoveryColor, getRecoveryLabel } from "@/lib/whoop";
import { Heart, Zap, Moon, Wind, Activity } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { MOCK_WEEKLY_RECOVERY } from "@/lib/mock-data";

interface WhoopPanelProps {
  snapshot: HealthSnapshot["user"];
  isConnected: boolean;
  onConnect?: () => void;
}

export function WhoopPanel({ snapshot, isConnected, onConnect }: WhoopPanelProps) {
  const recoveryColor = getRecoveryColor(snapshot.recovery);
  const recoveryLabel = getRecoveryLabel(snapshot.recovery);

  if (!isConnected) {
    return (
      <div className="bg-[#0a0a18] border border-[#1e1e3a] rounded-3xl p-8 flex flex-col items-center justify-center gap-4 min-h-[300px]">
        <div className="w-16 h-16 rounded-2xl bg-[#0d0d1a] flex items-center justify-center">
          <span className="text-3xl">⚡</span>
        </div>
        <div className="text-center">
          <h3 className="text-white font-semibold text-lg">Connect Whoop</h3>
          <p className="text-gray-400 text-sm mt-1">Sync your recovery, HRV, sleep & strain</p>
        </div>
        <button
          onClick={onConnect}
          className="px-6 py-3 rounded-xl font-semibold text-sm transition-all"
          style={{ background: recoveryColor, color: "#000" }}
        >
          Connect Whoop
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#0a0a18] border border-[#1e1e3a] rounded-3xl p-6 flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white font-bold text-xl">Your Health</h2>
          <p className="text-gray-400 text-sm">Powered by Whoop</p>
        </div>
        <div
          className="px-3 py-1 rounded-full text-xs font-semibold"
          style={{ background: `${recoveryColor}22`, color: recoveryColor, border: `1px solid ${recoveryColor}44` }}
        >
          {recoveryLabel}
        </div>
      </div>

      {/* Recovery ring + key metrics */}
      <div className="flex items-center gap-6">
        <RadialProgress
          value={snapshot.recovery}
          size={140}
          strokeWidth={14}
          color={recoveryColor}
          label={`${snapshot.recovery}%`}
          sublabel="Recovery"
        />
        <div className="flex flex-col gap-3 flex-1">
          <div className="flex items-center gap-2">
            <Heart size={14} className="text-red-400" />
            <span className="text-gray-400 text-xs">RHR</span>
            <span className="ml-auto text-white font-semibold">{snapshot.rhr} bpm</span>
          </div>
          <div className="flex items-center gap-2">
            <Activity size={14} className="text-purple-400" />
            <span className="text-gray-400 text-xs">HRV</span>
            <span className="ml-auto text-white font-semibold">{snapshot.hrv} ms</span>
          </div>
          <div className="flex items-center gap-2">
            <Wind size={14} className="text-blue-400" />
            <span className="text-gray-400 text-xs">SpO2</span>
            <span className="ml-auto text-white font-semibold">{snapshot.spo2}%</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap size={14} className="text-yellow-400" />
            <span className="text-gray-400 text-xs">Strain</span>
            <span className="ml-auto text-white font-semibold">{snapshot.strain}</span>
          </div>
          <div className="flex items-center gap-2">
            <Moon size={14} className="text-indigo-400" />
            <span className="text-gray-400 text-xs">Sleep</span>
            <span className="ml-auto text-white font-semibold">{snapshot.sleepHours}h · {snapshot.sleepPerformance}%</span>
          </div>
        </div>
      </div>

      {/* Weekly recovery chart */}
      <div>
        <p className="text-gray-400 text-xs uppercase tracking-wider mb-3">Recovery — 7 days</p>
        <ResponsiveContainer width="100%" height={100}>
          <AreaChart data={MOCK_WEEKLY_RECOVERY} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="recoveryGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={recoveryColor} stopOpacity={0.3} />
                <stop offset="95%" stopColor={recoveryColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="day" tick={{ fill: "#666", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} tick={{ fill: "#666", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: "#0d0d1a", border: "1px solid #1e1e3a", borderRadius: 12, color: "#fff" }}
              formatter={(v) => [`${v}%`, "Recovery"]}
            />
            <Area type="monotone" dataKey="recovery" stroke={recoveryColor} fill="url(#recoveryGrad)" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
