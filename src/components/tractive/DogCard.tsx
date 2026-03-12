"use client";

import { Dog } from "@/types";
import { getBatteryColor } from "@/lib/tractive";
import { Battery, MapPin, Navigation, Wifi, WifiOff } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";

interface DogCardProps {
  dog: Dog;
  isActive?: boolean;
  onClick?: () => void;
}

function BatteryBar({ level, state }: { level: number; state?: string }) {
  const color = getBatteryColor(level);
  const isCharging = state === "CHARGING";
  return (
    <div className="flex items-center gap-2">
      <div className="relative w-20 h-2 bg-[#1a1a2e] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${level}%`, background: color }}
        />
      </div>
      <span className="text-xs font-medium" style={{ color }}>
        {level}%{isCharging ? " ⚡" : ""}
      </span>
    </div>
  );
}

function SpeedBadge({ speed }: { speed: number }) {
  const kmh = speed * 3.6;
  if (kmh < 0.5) return null;
  return (
    <div className="flex items-center gap-1 px-2 py-0.5 bg-[#4fc3f720] rounded-full">
      <Navigation size={10} className="text-[#4fc3f7]" />
      <span className="text-xs text-[#4fc3f7] font-medium">{kmh.toFixed(1)} km/h</span>
    </div>
  );
}

export function DogCard({ dog, isActive, onClick }: DogCardProps) {
  const lastSeenText = dog.lastSeen
    ? formatDistanceToNow(new Date(dog.lastSeen), { addSuffix: true, locale: ru })
    : null;

  const locationLine = dog.address
    ? [dog.address.road, dog.address.city].filter(Boolean).join(", ")
    : dog.position
    ? `${dog.position.latitude.toFixed(4)}, ${dog.position.longitude.toFixed(4)}`
    : "Нет данных";

  return (
    <div
      onClick={onClick}
      className={`bg-[#0a0a18] border rounded-3xl p-5 cursor-pointer transition-all duration-200 flex flex-col gap-4 ${
        isActive
          ? "border-[#4fc3f7] shadow-lg shadow-[#4fc3f740]"
          : "border-[#1e1e3a] hover:border-[#2a2a4a]"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0d0d1a] flex items-center justify-center text-2xl">
            {dog.emoji}
          </div>
          <div>
            <h3 className="text-white font-bold">{dog.name}</h3>
            <p className="text-gray-400 text-xs">{dog.breed}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          {dog.isOnline ? (
            <div className="flex items-center gap-1.5 text-green-400">
              <Wifi size={12} />
              <span className="text-xs font-medium">Online</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-gray-500">
              <WifiOff size={12} />
              <span className="text-xs">Offline</span>
            </div>
          )}
          {lastSeenText && (
            <span className="text-gray-600 text-[10px]">{lastSeenText}</span>
          )}
        </div>
      </div>

      {/* Battery */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5 text-gray-400 text-xs">
          <Battery size={11} />
          <span>Батарея</span>
        </div>
        <BatteryBar level={dog.batteryLevel ?? 0} state={dog.batteryState} />
      </div>

      {/* Location */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5 text-gray-400 text-xs">
          <MapPin size={11} />
          <span>Местоположение</span>
          {dog.position && <SpeedBadge speed={dog.position.speed} />}
        </div>
        <p className="text-white text-sm font-medium">{locationLine}</p>
        {dog.position && (
          <p className="text-gray-600 text-[10px]">
            ±{dog.position.accuracy}m · {dog.position.sensor_used}
            {dog.position.altitude > 0 ? ` · ${Math.round(dog.position.altitude)}m alt` : ""}
          </p>
        )}
      </div>
    </div>
  );
}
