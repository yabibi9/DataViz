import { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  gradient: string;
  subtitle?: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

export default function StatCard({ title, value, icon, gradient, subtitle, trend }: StatCardProps) {
  return (
    <div className={`${gradient} rounded-xl p-6 text-white`}>
      <div className="flex items-center justify-between mb-4">
        {icon}
        <span className="text-white/70 text-sm">{title}</span>
      </div>
      <div className="text-3xl font-bold mb-2">{value}</div>
      <div className="flex items-center justify-between">
        <div className="text-white/70">{subtitle}</div>
        {trend && (
          <div className={`text-sm font-medium ${trend.isPositive ? "text-green-100" : "text-red-100"}`}>
            {trend.isPositive ? "+" : ""}{trend.value}
          </div>
        )}
      </div>
    </div>
  );
}