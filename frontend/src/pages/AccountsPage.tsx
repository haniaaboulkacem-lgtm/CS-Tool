import { useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { AccountsStats } from "@/components/AccountsTable/AccountsStats";
import { AccountsFilters } from "@/components/AccountsTable/AccountsFilters";
import { AccountsTable } from "@/components/AccountsTable/AccountsTable";
import { useAccounts, type SortState } from "@/hooks/useAccounts";
import { useFilterStore } from "@/stores/useFilterStore";

const PAGE_SIZE_OPTIONS = [25, 50, 100];

export function AccountsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page     = Math.max(1, parseInt(searchParams.get("page")     ?? "1",   10));
  const pageSize = ([25, 50, 100].includes(parseInt(searchParams.get("size") ?? "100", 10))
    ? parseInt(searchParams.get("size") ?? "100", 10)
    : 100) as number;
  const sortBy  = searchParams.get("sort") ?? "name";
  const sortDir = (searchParams.get("dir") ?? "asc") as "asc" | "desc";
  const sort: SortState = { by: sortBy, dir: sortDir };

  // Use a separate query just for count on this page
  const { data: result } = useAccounts(page, pageSize, sort);
  const totalCount = result?.count ?? 0;

  const { search, plan, status: filterStatus, csmOwner, isDelinquent } = useFilterStore();
  const hasFilters = !!(search || plan || filterStatus || csmOwner || isDelinquent);

  function setPage(p: number) {
    setSearchParams((prev) => { prev.set("page", String(p)); return prev; });
  }
  function setPageSize(s: number) {
    setSearchParams((prev) => { prev.set("size", String(s)); prev.set("page", "1"); return prev; });
  }
  function handleSort(col: string) {
    setSearchParams((prev) => {
      if (prev.get("sort") === col) {
        prev.set("dir", prev.get("dir") === "asc" ? "desc" : "asc");
      } else {
        prev.set("sort", col);
        prev.set("dir", "asc");
      }
      prev.set("page", "1");
      return prev;
    });
  }

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const from = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const to   = Math.min(page * pageSize, totalCount);

  return (
    <main className="p-4 lg:p-6 space-y-4 max-w-screen-2xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Accounts</h2>
      </div>

      <AccountsStats />
      <AccountsFilters />

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {totalCount > 0
            ? `Showing ${from.toLocaleString()}–${to.toLocaleString()} of ${totalCount.toLocaleString()} accounts`
            : hasFilters ? "No accounts match the current filters" : "No accounts"}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-xs">Rows per page</span>
          <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v))}>
            <SelectTrigger className="h-7 w-20 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZE_OPTIONS.map((n) => (
                <SelectItem key={n} value={String(n)}>{n}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <AccountsTable page={page} pageSize={pageSize} sort={sort} onSort={handleSort} />

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1 pt-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="h-8 gap-1"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </Button>

          {buildPageRange(page, totalPages).map((p, i) =>
            p === "…" ? (
              <span key={`ellipsis-${i}`} className="px-2 text-muted-foreground text-sm">…</span>
            ) : (
              <Button
                key={p}
                variant={p === page ? "default" : "outline"}
                size="sm"
                onClick={() => setPage(p as number)}
                className="h-8 w-8 p-0 text-xs"
              >
                {p}
              </Button>
            )
          )}

          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
            className="h-8 gap-1"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </main>
  );
}

function buildPageRange(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | "…")[] = [];
  const add = (p: number | "…") => { if (pages[pages.length - 1] !== p) pages.push(p); };

  add(1);
  if (current > 3) add("…");
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) add(p);
  if (current < total - 2) add("…");
  add(total);

  return pages;
}
