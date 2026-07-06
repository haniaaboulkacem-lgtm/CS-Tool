import { Loader2, XCircle } from "lucide-react";
import { useSyncStore } from "@/stores/useSyncStore";
import { timeAgo } from "@/utils/formatDate";
import { cn } from "@/lib/utils";

export function SyncStatusIndicator() {
  const { status, lastSyncedAt } = useSyncStore();

  return (
    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
      {status === "running" && (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-500" />
          <span>Syncing…</span>
        </>
      )}
      {status === "idle" || status === "success" ? (
        <>
          <span className={cn("h-2 w-2 rounded-full", lastSyncedAt ? "bg-green-500" : "bg-muted-foreground")} />
          {lastSyncedAt && <span>Synced {timeAgo(lastSyncedAt)}</span>}
        </>
      ) : null}
      {status === "error" && (
        <>
          <XCircle className="h-3.5 w-3.5 text-red-500" />
          <span className="text-red-500">Sync error</span>
        </>
      )}
    </div>
  );
}
