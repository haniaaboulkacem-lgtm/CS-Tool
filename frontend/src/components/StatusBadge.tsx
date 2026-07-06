import { Badge } from "@/components/ui/badge";

const STATUS_VARIANT: Record<string, "success" | "warning" | "destructive" | "secondary" | "outline"> = {
  active: "success",
  trial: "warning",
  churned: "destructive",
  inactive: "secondary",
  suspended: "destructive",
  pending: "outline",
};

export function StatusBadge({ status }: { status: string | null }) {
  if (!status) return <span className="text-muted-foreground text-xs">—</span>;
  const variant = STATUS_VARIANT[status.toLowerCase()] ?? "secondary";
  return (
    <Badge variant={variant} className="capitalize">
      {status}
    </Badge>
  );
}

export function PlanBadge({ plan }: { plan: string | null }) {
  if (!plan) return <span className="text-muted-foreground text-xs">—</span>;
  return (
    <Badge variant="info" className="capitalize font-mono text-xs">
      {plan}
    </Badge>
  );
}
