import { format, parseISO, isToday, isYesterday } from "date-fns";
import { RefreshCw, User } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccountHistory } from "@/hooks/useAccountHistory";
import { fieldLabel } from "@/utils/fieldLabel";
import { formatDateTime } from "@/utils/formatDate";
import type { AccountHistory } from "@/types";

export function HistoryTab({ accountId }: { accountId: string }) {
  const { data: history, isLoading } = useAccountHistory(accountId);

  if (isLoading) {
    return (
      <div className="pt-4 space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (!history?.length) {
    return (
      <div className="pt-4 text-center py-12 text-muted-foreground text-sm">
        No history recorded yet
      </div>
    );
  }

  // Group by date
  const groups = groupByDate(history);

  return (
    <div className="pt-4 space-y-6">
      {groups.map(({ dateLabel, items }) => (
        <div key={dateLabel}>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            {dateLabel}
          </p>
          <div className="space-y-1">
            {items.map((entry) => (
              <HistoryEntry key={entry.id} entry={entry} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function HistoryEntry({ entry }: { entry: AccountHistory }) {
  const isNumericIncrease =
    entry.old_value !== null &&
    entry.new_value !== null &&
    !isNaN(Number(entry.old_value)) &&
    !isNaN(Number(entry.new_value)) &&
    Number(entry.new_value) > Number(entry.old_value);

  const isNumericDecrease =
    entry.old_value !== null &&
    entry.new_value !== null &&
    !isNaN(Number(entry.old_value)) &&
    !isNaN(Number(entry.new_value)) &&
    Number(entry.new_value) < Number(entry.old_value);

  const colorClass = isNumericIncrease
    ? "border-l-green-400"
    : isNumericDecrease
    ? "border-l-red-400"
    : "border-l-border";

  return (
    <div className={`flex items-start gap-3 border-l-2 pl-3 py-1.5 ${colorClass}`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium">{fieldLabel(entry.field)}</span>
          <span className="text-xs text-muted-foreground">
            <span className="line-through">{entry.old_value ?? "—"}</span>
            {" → "}
            <span className="font-medium text-foreground">{entry.new_value ?? "—"}</span>
          </span>
        </div>
        <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
          <span>{formatDateTime(entry.changed_at)}</span>
          <span>·</span>
          {entry.users?.full_name ? (
            <span className="flex items-center gap-0.5">
              <User className="h-3 w-3" />
              {entry.users.full_name}
            </span>
          ) : (
            <span className="flex items-center gap-0.5">
              <RefreshCw className="h-3 w-3" />
              Sync
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function groupByDate(history: AccountHistory[]) {
  const groups: Record<string, AccountHistory[]> = {};
  for (const entry of history) {
    const date = parseISO(entry.changed_at);
    const label = isToday(date)
      ? "Today"
      : isYesterday(date)
      ? "Yesterday"
      : format(date, "MMMM d, yyyy");
    if (!groups[label]) groups[label] = [];
    groups[label].push(entry);
  }
  return Object.entries(groups).map(([dateLabel, items]) => ({ dateLabel, items }));
}
