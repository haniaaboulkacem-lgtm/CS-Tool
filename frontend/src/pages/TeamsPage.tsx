import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useTeams } from "@/hooks/useTeams";

const PAGE_SIZE = 50;

export function TeamsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [inputValue, setInputValue] = useState("");

  const { data: result, isLoading } = useTeams(page, PAGE_SIZE, search);
  const teams = result?.data ?? [];
  const totalCount = result?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const from = totalCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, totalCount);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearch(inputValue);
    setPage(1);
  }

  return (
    <main className="p-4 lg:p-6 space-y-4 max-w-screen-2xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Teams</h2>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 max-w-sm">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search team name..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="pl-8 h-9 text-sm"
          />
        </div>
        <Button type="submit" size="sm">Search</Button>
        {search && (
          <Button variant="ghost" size="sm" onClick={() => { setSearch(""); setInputValue(""); setPage(1); }}>
            Clear
          </Button>
        )}
      </form>

      <div className="text-sm text-muted-foreground">
        {totalCount > 0
          ? `Showing ${from.toLocaleString()}–${to.toLocaleString()} of ${totalCount.toLocaleString()} teams`
          : "No teams found"}
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Account</TableHead>
              <TableHead>Members</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 5 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              : teams.length === 0
              ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                    No teams found
                  </TableCell>
                </TableRow>
              )
              : teams.map((team) => (
                <TableRow key={team.id} className="hover:bg-muted/50">
                  <TableCell className="font-medium">
                    <Link to={`/teams/${team.id}`} className="text-primary hover:underline">
                      {team.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    {(team as any).accounts ? (
                      <Link
                        to={`/accounts/${team.account_id}`}
                        className="text-primary hover:underline text-sm"
                      >
                        {(team as any).accounts.name}
                      </Link>
                    ) : "—"}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {team.user_count}
                  </TableCell>
                  <TableCell>
                    {team.account_type
                      ? <Badge variant="outline" className="text-xs">{team.account_type}</Badge>
                      : <span className="text-muted-foreground text-xs">—</span>}
                  </TableCell>
                  <TableCell>
                    {team.archived
                      ? <Badge variant="secondary" className="text-xs">Archived</Badge>
                      : <span className="flex items-center gap-1.5 text-xs"><span className="h-2 w-2 rounded-full bg-green-500 inline-block" />Active</span>}
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)} className="gap-1">
            <ChevronLeft className="h-3.5 w-3.5" />Previous
          </Button>
          <span className="text-sm text-muted-foreground">Page {page} / {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="gap-1">
            Next<ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </main>
  );
}
