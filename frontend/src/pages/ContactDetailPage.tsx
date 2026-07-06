import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { useContactDetail } from "@/hooks/useContacts";
import { useContactTeams } from "@/hooks/useTeams";
import type { Team } from "@/types";

export function ContactDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: contact, isLoading, error } = useContactDetail(id ?? "");

  if (error) {
    return (
      <main className="p-4 lg:p-6">
        <p className="text-sm text-destructive">Failed to load contact: {(error as Error).message}</p>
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
          <Skeleton className="h-4 w-96" />
          <Skeleton className="h-px w-full" />
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
          </div>
        </div>
      ) : contact ? (
        <>
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold">{contact.full_name || contact.email}</h1>
              {contact.account_type && <Badge variant="outline">{contact.account_type}</Badge>}
              {contact.is_active
                ? <Badge variant="default" className="bg-green-500 text-white">Active</Badge>
                : <Badge variant="secondary">Inactive</Badge>}
              {contact.omniscient && <Badge variant="destructive">Admin</Badge>}
            </div>
          </div>

          <Separator />

          <Section title="Identity">
            <Row label="ID"         value={<span className="font-mono text-xs">{contact.id}</span>} />
            <Row label="First name" value={contact.first_name} />
            <Row label="Last name"  value={contact.last_name} />
            <Row label="Email"      value={contact.email} />
            <Row label="Platform"   value={contact.platform} />
            <Row label="Role"       value={contact.account_type} />
            <Row label="SSO issuer" value={contact.sso_issuer} />
          </Section>

          <Separator />

          <Section title="Account">
            <Row label="Company" value={
              contact.accounts
                ? <Link to={`/accounts/${contact.accounts.upfluence_id}`} className="text-primary hover:underline font-medium">
                    {contact.accounts.name}
                  </Link>
                : null
            } />
            <Row label="Account ID" value={
              contact.accounts
                ? <span className="font-mono text-xs">{contact.accounts.upfluence_id}</span>
                : null
            } />
          </Section>

          <Separator />

          <Section title="Access">
            <Row label="Active"             value={contact.is_active ? "Yes" : "No"} forceShow />
            <Row label="Expires at"         value={contact.expires_at ? new Date(contact.expires_at).toLocaleDateString() : null} />
            <Row label="Email validated at" value={contact.email_validated_at ? new Date(contact.email_validated_at).toLocaleDateString() : null} />
            <Row label="Deactivated at"     value={contact.deactivated_at ? new Date(contact.deactivated_at).toLocaleDateString() : null} />
          </Section>

          <Separator />

          <TeamsSection contactId={contact.id} />
        </>
      ) : null}
    </main>
  );
}

function TeamsSection({ contactId }: { contactId: string }) {
  const { data: teams = [] } = useContactTeams(contactId);

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold">Teams ({teams.length})</h2>
      {teams.length === 0 ? (
        <p className="text-sm text-muted-foreground">No teams.</p>
      ) : (
        <div className="divide-y divide-border rounded-md border">
          {teams.map((team) => (
            <TeamRow key={team.id} team={team} />
          ))}
        </div>
      )}
    </div>
  );
}

function TeamRow({ team }: { team: Team }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 text-sm">
      <div>
        <span className="font-medium">{team.name}</span>
        {team.account_type && (
          <span className="ml-2 text-xs text-muted-foreground">{team.account_type}</span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">{team.user_count} members</span>
        {team.archived && <Badge variant="secondary" className="text-xs">Archived</Badge>}
        {team.omniscient && <Badge variant="destructive" className="text-xs">Admin</Badge>}
      </div>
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
