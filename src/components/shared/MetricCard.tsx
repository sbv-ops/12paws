"use client";

interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: React.ReactNode;
  color?: string;
  trend?: "up" | "down" | "neutral";
  className?: string;
}

export function MetricCard({ label, value, unit, icon, color = "#4fc3f7", className = "" }: MetricCardProps) {
  return (
    <div className={`bg-[#0d0d1a] border border-[#1e1e3a] rounded-2xl p-4 flex flex-col gap-1 ${className}`}>
      <div className="flex items-center gap-2 text-gray-400 text-xs uppercase tracking-wider">
        {icon && <span style={{ color }}>{icon}</span>}
        {label}
      </div>
      <div className="flex items-baseline gap-1 mt-1">
        <span className="text-2xl font-bold text-white">{value}</span>
        {unit && <span className="text-sm text-gray-400">{unit}</span>}
      </div>
    </div>
  );
}
