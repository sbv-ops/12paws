"use client";

import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { RefreshCw } from "lucide-react";

interface SystemHeaderProps {
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function SystemHeader({ onRefresh, isRefreshing }: SystemHeaderProps) {
  const now = new Date();
  const dateStr = format(now, "EEEE, d MMMM", { locale: ru });
  const timeStr = format(now, "HH:mm");

  return (
    <header className="flex items-center justify-between py-4 px-1">
      <div>
        <div className="flex items-center gap-2">
          <span className="text-2xl">🐾</span>
          <h1 className="text-white font-black text-2xl tracking-tight">12paws</h1>
        </div>
        <p className="text-gray-400 text-sm capitalize mt-0.5">{dateStr} · {timeStr}</p>
      </div>
      <button
        onClick={onRefresh}
        disabled={isRefreshing}
        className="w-10 h-10 rounded-2xl bg-[#0d0d1a] border border-[#1e1e3a] flex items-center justify-center text-gray-400 hover:text-white hover:border-[#2a2a4a] transition-all disabled:opacity-50"
      >
        <RefreshCw size={16} className={isRefreshing ? "animate-spin" : ""} />
      </button>
    </header>
  );
}
