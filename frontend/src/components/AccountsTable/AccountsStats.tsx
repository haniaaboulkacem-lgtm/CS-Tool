import { Users, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccountStats } from "@/hooks/useAccounts";

export function AccountsStats() {
  const { data, isLoading } = useAccountStats();

  const stats = [
    { label: "Total Accounts", value: data?.total     ?? 0, icon: Users,          color: "text-blue-500"  },
    { label: "Active",         value: data?.active    ?? 0, icon: CheckCircle2,    color: "text-green-500" },
    { label: "Inactive",       value: data?.inactive  ?? 0, icon: XCircle,         color: "text-slate-400" },
    { label: "Delinquent",     value: data?.delinquent ?? 0, icon: AlertTriangle,  color: "text-red-500"   },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((s) => (
        <Card key={s.label}>
          <CardContent className="p-4">
            {isLoading ? (
              <Skeleton className="h-12 w-full" />
            ) : (
              <div className="flex items-center gap-3">
                <s.icon className={`h-5 w-5 ${s.color} flex-shrink-0`} />
                <div>
                  <p className="text-2xl font-bold leading-none">{s.value.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
