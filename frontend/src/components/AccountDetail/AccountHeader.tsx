import { useNavigate } from "react-router-dom";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge, PlanBadge } from "@/components/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, timeAgo } from "@/utils/formatDate";
import type { Account } from "@/types";

interface Props {
  account: Account | undefined;
  isLoading: boolean;
}

export function AccountHeader({ account, isLoading }: Props) {
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="space-y-3 pb-4 border-b">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
      </div>
    );
  }

  if (!account) return null;

  return (
    <div className="pb-4 border-b space-y-2">
      <Button variant="ghost" size="sm" onClick={() => navigate("/accounts")} className="gap-1 -ml-2 h-7 text-xs">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to accounts
      </Button>

      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold">{account.name}</h1>
            <PlanBadge plan={account.plan} />
            <StatusBadge status={account.status} />
            {account.is_delinquent && (
              <Badge variant="destructive" className="gap-1">
                <AlertTriangle className="h-3 w-3" />
                Delinquent
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground flex flex-wrap gap-3">
            <span>
              ID: <span className="font-mono">{account.upfluence_id}</span>
            </span>
            {account.users && (
              <span>CSM: <span className="font-medium">{(account.users as any)?.full_name ?? "—"}</span></span>
            )}
            {account.contract_end && (
              <span>Contract ends: <span className="font-medium">{formatDate(account.contract_end)}</span></span>
            )}
            <span>Last synced: <span className="font-medium">{timeAgo(account.synced_at)}</span></span>
          </p>
        </div>

      </div>
    </div>
  );
}
