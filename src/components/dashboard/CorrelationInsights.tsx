"use client";

import { HealthSnapshot } from "@/types";
import { TrendingUp, TrendingDown, Minus, Lightbulb } from "lucide-react";

interface Insight {
  type: "positive" | "negative" | "neutral";
  emoji: string;
  title: string;
  body: string;
}

function generateInsights(snapshot: HealthSnapshot): Insight[] {
  const insights: Insight[] = [];
  const { user, dogs } = snapshot;

  // Recovery-based walk suggestion
  if (user.recovery >= 67) {
    insights.push({
      type: "positive",
      emoji: "🏃",
      title: "Great day for a walk",
      body: `Recovery ${user.recovery}% — you're well rested. Take the dogs out and make the most of it.`,
    });
  }

  // Low recovery warning
  if (user.recovery < 34) {
    insights.push({
      type: "negative",
      emoji: "😴",
      title: "Rest day recommended",
      body: `Recovery ${user.recovery}% — your body needs to recharge. Keep dog walks short and easy today.`,
    });
  }

  // HRV insight
  if (user.hrv > 70) {
    insights.push({
      type: "positive",
      emoji: "💚",
      title: "Excellent HRV",
      body: `${user.hrv} ms — strong nervous system recovery. Good time to push training.`,
    });
  }

  // Low battery warning
  const lowBattery = dogs.find((d) => d.batteryLevel < 25);
  if (lowBattery) {
    insights.push({
      type: "negative",
      emoji: "🔋",
      title: `${lowBattery.name}'s tracker needs charging`,
      body: `Battery at ${lowBattery.batteryLevel}%. Charge it today to avoid losing GPS coverage.`,
    });
  }

  // Dog moving
  const movingDog = dogs.find((d) => d.isOnline && (d.position?.speed ?? 0) * 3.6 > 1);
  if (movingDog) {
    const kmh = ((movingDog.position?.speed ?? 0) * 3.6).toFixed(1);
    insights.push({
      type: "neutral",
      emoji: "🐾",
      title: `${movingDog.name} is on the move`,
      body: `Currently at ${kmh} km/h near ${movingDog.address?.city ?? "unknown location"}.`,
    });
  }

  // Offline dog
  const offline = dogs.find((d) => !d.isOnline);
  if (offline) {
    insights.push({
      type: "neutral",
      emoji: "📡",
      title: `${offline.name}'s tracker is offline`,
      body: "No GPS signal. Check if the dog is indoors or if the tracker battery is dead.",
    });
  }

  // All online
  const allOnline = dogs.every((d) => d.isOnline);
  if (allOnline && insights.length < 2) {
    insights.push({
      type: "positive",
      emoji: "✅",
      title: "All trackers online",
      body: "Every dog's GPS is live and reporting. You're covered.",
    });
  }

  if (insights.length === 0) {
    insights.push({
      type: "neutral",
      emoji: "✅",
      title: "Everything looks good",
      body: "You and your dogs are doing great today.",
    });
  }

  return insights.slice(0, 4);
}

export function CorrelationInsights({ snapshot }: { snapshot: HealthSnapshot }) {
  const insights = generateInsights(snapshot);

  const iconMap = {
    positive: <TrendingUp size={14} className="text-green-400" />,
    negative: <TrendingDown size={14} className="text-red-400" />,
    neutral: <Minus size={14} className="text-gray-400" />,
  };

  const borderMap = {
    positive: "border-green-900/40",
    negative: "border-red-900/40",
    neutral: "border-[#1e1e3a]",
  };

  return (
    <div className="bg-[#0a0a18] border border-[#1e1e3a] rounded-3xl p-6 flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Lightbulb size={16} className="text-yellow-400" />
        <h2 className="text-white font-bold text-lg">Insights</h2>
      </div>
      <div className="flex flex-col gap-3">
        {insights.map((ins, i) => (
          <div
            key={i}
            className={`flex gap-3 p-3 rounded-2xl bg-[#0d0d1a] border ${borderMap[ins.type]}`}
          >
            <span className="text-xl mt-0.5">{ins.emoji}</span>
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-1.5">
                {iconMap[ins.type]}
                <span className="text-white text-sm font-semibold">{ins.title}</span>
              </div>
              <p className="text-gray-400 text-xs leading-relaxed">{ins.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
