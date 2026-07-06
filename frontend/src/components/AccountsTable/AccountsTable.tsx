import { Link } from "react-router-dom";
import { AlertTriangle, ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge, PlanBadge } from "@/components/StatusBadge";
import { useAccounts, type SortState } from "@/hooks/useAccounts";
import { cn } from "@/lib/utils";
import type { Account } from "@/types";

interface Props {
  page: number;
  pageSize: number;
  sort: SortState;
  onSort: (col: string) => void;
}

const COLUMNS: { key: string; label: string; className?: string }[] = [
  { key: "name",          label: "Name" },
  { key: "upfluence_id",  label: "Upfluence ID", className: "font-mono" },
  { key: "plan",          label: "Plan" },
  { key: "status",        label: "Status" },
  { key: "is_delinquent", label: "Delinquent" },
  { key: "seat_limit",    label: "Seat limit", className: "text-right" },
];

export function AccountsTable({ page, pageSize, sort, onSort }: Props) {
  const { data: result, isLoading, error } = useAccounts(page, pageSize, sort);
  const accounts = result?.data ?? [];

  if (error) {
    return (
      <div className="rounded-md border p-8 text-center text-sm text-destructive">
        Failed to load accounts: {(error as Error).message}
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            {COLUMNS.map((col) => (
              <SortableHead
                key={col.key}
                colKey={col.key}
                label={col.label}
                sort={sort}
                onSort={onSort}
                className={col.className}
              />
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <TableRow key={i}>
                  {COLUMNS.map((_, j) => (
                    <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                  ))}
                </TableRow>
              ))
            : accounts.length === 0
            ? (
              <TableRow>
                <TableCell colSpan={COLUMNS.length} className="text-center py-12 text-muted-foreground">
                  No accounts found
                </TableCell>
              </TableRow>
            )
            : accounts.map((account) => (
              <AccountRow key={account.upfluence_id} account={account} />
            ))}
        </TableBody>
      </Table>
    </div>
  );
}

function SortableHead({
  colKey, label, sort, onSort, className,
}: { colKey: string; label: string; sort: SortState; onSort: (k: string) => void; className?: string }) {
  const active = sort.by === colKey;
  return (
    <TableHead
      className={cn("cursor-pointer select-none hover:text-foreground", className)}
      onClick={() => onSort(colKey)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        {active ? (
          sort.dir === "asc"
            ? <ChevronUp className="h-3.5 w-3.5" />
            : <ChevronDown className="h-3.5 w-3.5" />
        ) : (
          <ChevronsUpDown className="h-3.5 w-3.5 opacity-30" />
        )}
      </span>
    </TableHead>
  );
}

function AccountRow({ account }: { account: Account }) {
  return (
    <TableRow className="hover:bg-muted/50">
      <TableCell className="font-medium">
        <div className="flex items-center gap-1.5">
          {account.is_delinquent && (
            <AlertTriangle className="h-3.5 w-3.5 text-red-500 flex-shrink-0" />
          )}
          <Link
            to={`/accounts/${account.upfluence_id}`}
            className="text-primary hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            {account.name}
          </Link>
        </div>
      </TableCell>
      <TableCell className="font-mono text-xs text-muted-foreground">
        {account.upfluence_id}
      </TableCell>
      <TableCell><PlanBadge plan={account.plan} /></TableCell>
      <TableCell><StatusBadge status={account.status} /></TableCell>
      <TableCell>
        {account.is_delinquent
          ? <span className="inline-flex items-center gap-1 text-xs text-red-600 dark:text-red-400 font-medium"><AlertTriangle className="h-3.5 w-3.5" />Yes</span>
          : <span className="text-xs text-muted-foreground">No</span>}
      </TableCell>
      <TableCell className="text-right font-mono text-sm">
        {account.seat_limit > 0 ? account.seat_limit.toLocaleString() : <span className="text-muted-foreground">—</span>}
      </TableCell>
    </TableRow>
  );
}
