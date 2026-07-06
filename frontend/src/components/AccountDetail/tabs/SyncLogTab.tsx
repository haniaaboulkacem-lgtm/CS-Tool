import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useSyncLog } from "@/hooks/useSyncLog";
import { formatDateTime } from "@/utils/formatDate";

const STATUS_VARIANT: Record<string, "success" | "warning" | "destructive" | "secondary" | "outline"> = {
  success: "success",
  partial: "warning",
  error: "destructive",
  running: "outline",
};

export function SyncLogTab() {
  const { data: logs, isLoading } = useSyncLog(20);
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="pt-4 rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-8"></TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Triggered By</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Synced</TableHead>
            <TableHead className="text-right">Failed</TableHead>
            <TableHead>Duration</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading
            ? Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 7 }).map((_, j) => (
                    <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                  ))}
                </TableRow>
              ))
            : logs?.length === 0
            ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No sync history
                </TableCell>
              </TableRow>
            )
            : logs?.map((log) => (
              <>
                <TableRow
                  key={log.id}
                  className={log.errors?.length ? "cursor-pointer" : ""}
                  onClick={() => log.errors?.length && setExpanded(expanded === log.id ? null : log.id)}
                >
                  <TableCell>
                    {log.errors?.length > 0 && (
                      expanded === log.id
                        ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                        : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                    )}
                  </TableCell>
                  <TableCell className="text-sm">{formatDateTime(log.started_at)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{log.triggered_by ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANT[log.status] ?? "secondary"} className="capitalize">
                      {log.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm">{log.accounts_synced}</TableCell>
                  <TableCell className="text-right font-mono text-sm">{log.accounts_failed}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {log.finished_at ? duration(log.started_at, log.finished_at) : "—"}
                  </TableCell>
                </TableRow>
                {expanded === log.id && log.errors?.length > 0 && (
                  <TableRow key={`${log.id}-errors`}>
                    <TableCell colSpan={7} className="bg-muted/50">
                      <div className="space-y-1 py-2">
                        {log.errors.map((err, i) => (
                          <p key={i} className="text-xs font-mono text-destructive">{err}</p>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </>
            ))}
        </TableBody>
      </Table>
    </div>
  );
}

function duration(start: string, end: string): string {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.round(s / 60)}m ${s % 60}s`;
}
