import { Progress } from "@/components/ui/progress";
import { limitColor, limitPct, limitColorClass } from "@/utils/limitColor";
import { cn } from "@/lib/utils";

interface LimitBarProps {
  label: string;
  usage: number;
  limit: number;
  showValues?: boolean;
  className?: string;
}

export function LimitBar({ label, usage, limit, showValues = true, className }: LimitBarProps) {
  const pct = limitPct(usage, limit);
  const color = limitColor(usage, limit);
  const colorClass = limitColorClass[color];

  return (
    <div className={cn("space-y-1", className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        {showValues && (
          <span className={cn("font-mono font-medium", color === "red" && "text-red-600 dark:text-red-400", color === "amber" && "text-amber-600 dark:text-amber-400")}>
            {limit > 0 ? `${usage.toLocaleString()} / ${limit.toLocaleString()} (${pct}%)` : usage.toLocaleString()}
          </span>
        )}
      </div>
      {limit > 0 && (
        <Progress value={pct} className="h-1.5" indicatorClassName={colorClass} />
      )}
    </div>
  );
}
