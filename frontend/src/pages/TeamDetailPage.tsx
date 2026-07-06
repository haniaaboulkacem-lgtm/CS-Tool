import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { useTeamDetail, useTeamMembers } from "@/hooks/useTeams";
import type { Contact } from "@/types";

export function TeamDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: team, isLoading, error } = useTeamDetail(id ?? "");
  const { data: members = [] } = useTeamMembers(id ?? "");

  if (error) {
    return (
      <main className="p-4 lg:p-6">
        <p className="text-sm text-destructive">Failed to load team: {(error as Error).message}</p>
      </main>
    );
  }

  return (
    <main className="p-4 lg:p-6 max-w-3xl mx-auto space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="gap-1 -ml-2 h-7 text-xs">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </Button>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-px w-full" />
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
          </div>
        </div>
      ) : team ? (
        <>
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold">{team.name}</h1>
              {team.account_type && <Badge variant="outline">{team.account_type}</Badge>}
              {team.archived
                ? <Badge variant="secondary">Archived</Badge>
                : <Badge variant="default" className="bg-green-500 text-white">Active</Badge>}
              {team.omniscient && <Badge variant="destructive">Admin</Badge>}
            </div>
          </div>

          <Separator />

          <Section title="Details">
            <Row label="ID"       value={<span className="font-mono text-xs">{team.id}</span>} />
            <Row label="Account"  value={
              team.accounts
                ? <Link to={`/accounts/${team.account_id}`} className="text-primary hover:underline font-medium">
                    {team.accounts.name}
                  </Link>
                : null
            } />
            <Row label="Type"     value={team.account_type} />
            <Row label="Currency" value={team.currency} />
            <Row label="Members"  value={String(team.user_count)} forceShow />
          </Section>

          {team.scopes && team.scopes.length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <h2 className="text-sm font-semibold">Scopes</h2>
                <div className="flex flex-wrap gap-1.5">
                  {team.scopes.map((s) => (
                    <Badge key={s} variant="secondary" className="text-xs font-mono">{s}</Badge>
                  ))}
                </div>
              </div>
            </>
          )}

          <Separator />

          <MembersSection members={members} />
        </>
      ) : null}
    </main>
  );
}

function MembersSection({ members }: { members: Contact[] }) {
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold">Members ({members.length})</h2>
      {members.length === 0 ? (
        <p className="text-sm text-muted-foreground">No members found.</p>
      ) : (
        <div className="divide-y divide-border rounded-md border">
          {members.map((c) => (
            <div key={c.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
              <div>
                <Link to={`/contacts/${c.id}`} className="font-medium text-primary hover:underline">
                  {c.full_name || c.email}
                </Link>
                <p className="text-xs text-muted-foreground">{c.email}</p>
              </div>
              <div className="flex items-center gap-2">
                {c.account_type && (
                  <Badge variant="outline" className="text-xs">{c.account_type}</Badge>
                )}
                {c.is_active
                  ? <span className="h-2 w-2 rounded-full bg-green-500 inline-block" title="Active" />
                  : <span className="h-2 w-2 rounded-full bg-slate-400 inline-block" title="Inactive" />}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold">{title}</h2>
      <div className="divide-y divide-border rounded-md border">{children}</div>
    </div>
  );
}

function Row({ label, value, forceShow = false }: {
  label: string;
  value: React.ReactNode;
  forceShow?: boolean;
}) {
  if (!forceShow && (value === null || value === undefined || value === "")) return null;
  return (
    <div className="grid grid-cols-[180px_1fr] items-center px-4 py-2.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
