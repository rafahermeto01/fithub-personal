import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DashboardCardProps {
  title: string;
  value?: string;
  subtitle?: string;
  icon?: ReactNode;
  accent?: boolean;
  children?: ReactNode;
  className?: string;
}

export default function DashboardCard({ title, value, subtitle, icon, accent, children, className }: DashboardCardProps) {
  return (
    <div
      className={cn(
        "bg-card border rounded-xl p-5 transition-colors w-full max-w-full overflow-hidden",
        accent ? "border-primary/30" : "border-border",
        className
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">{title}</p>
          {value && (
            <p className="text-2xl font-display font-bold text-foreground mt-1 tabular-nums break-words">{value}</p>
          )}
          {subtitle && (
            <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>
          )}
        </div>
        {icon && (
          <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center", accent ? "bg-primary/10" : "bg-secondary")}>
            {icon}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
