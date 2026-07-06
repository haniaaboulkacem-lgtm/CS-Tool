export function limitColor(usage: number, limit: number): "green" | "amber" | "red" {
  if (limit === 0) return "green";
  const pct = (usage / limit) * 100;
  if (pct >= 90) return "red";
  if (pct >= 70) return "amber";
  return "green";
}

export function limitPct(usage: number, limit: number): number {
  if (limit === 0) return 0;
  return Math.min(100, Math.round((usage / limit) * 100));
}

export const limitColorClass: Record<"green" | "amber" | "red", string> = {
  green: "bg-green-500",
  amber: "bg-amber-500",
  red: "bg-red-500",
};
