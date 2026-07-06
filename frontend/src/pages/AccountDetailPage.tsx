import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, AlertTriangle, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { StatusBadge, PlanBadge } from "@/components/StatusBadge";
import { EditableRow } from "@/components/EditableRow";
import { AccountEditDialog } from "@/components/AccountEditDialog";
import { useAccountDetail } from "@/hooks/useAccountDetail";
import { useAccountContacts } from "@/hooks/useContacts";
import { useAccountTeams } from "@/hooks/useTeams";
import { useUpdateAccount, useDeleteAccount } from "@/hooks/useUpdateAccount";
import type { Account, Contact, Team } from "@/types";

export function AccountDetailPage() {
  const { upfluenceId } = useParams<{ upfluenceId: string }>();
  const navigate = useNavigate();
  const { data: account, isLoading, error } = useAccountDetail(upfluenceId ?? "");

  if (error) {
    return (
      <main className="p-4 lg:p-6">
        <p className="text-sm text-destructive">Failed to load account: {(error as Error).message}</p>
      </main>
    );
  }

  return (
    <main className="p-4 lg:p-6 max-w-3xl mx-auto space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="gap-1 -ml-2 h-7 text-xs">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to accounts
      </Button>

      {isLoading ? (
        <HeaderSkeleton />
      ) : account ? (
        <AccountDetailContent account={account} />
      ) : null}
    </main>
  );
}

function HeaderSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-7 w-56" />
      <Skeleton className="h-4 w-96" />
      <Skeleton className="h-px w-full" />
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
      </div>
    </div>
  );
}

function AccountDetailContent({ account }: { account: Account }) {
  const navigate = useNavigate();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { data: contacts = [] } = useAccountContacts(account.upfluence_id);
  const { data: teams = [] } = useAccountTeams(account.upfluence_id);
  const { mutateAsync: update } = useUpdateAccount(account.upfluence_id);
  const { mutateAsync: deleteAccount, isPending: deleting } = useDeleteAccount(account.upfluence_id);

  function save(field: string) {
    return async (value: string | null) => { await update({ field, value }); };
  }

  function saveNum(field: string) {
    return async (value: string | null) => {
      await update({ field, value: value !== null ? Number(value) : null });
    };
  }

  async function handleDelete() {
    await deleteAccount();
    navigate("/accounts");
  }

  return (
    <>
      <AccountEditDialog account={account} open={editOpen} onClose={() => setEditOpen(false)} />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {account.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the account and all its contacts from Supabase. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-4">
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
          <div className="flex items-center gap-2 flex-shrink-0">
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setEditOpen(true)}>
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </Button>
            <Button size="sm" variant="destructive" className="gap-1.5" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </Button>
          </div>
        </div>
      </div>

      <Separator />

      {/* Identity */}
      <Section title="Identity">
        <Row label="Upfluence ID"  value={<span className="font-mono">{account.upfluence_id}</span>} />
        <Row label="Salesforce ID"  value={account.salesforce_id ? <span className="font-mono text-xs">{account.salesforce_id}</span> : null} />
        <Row label="Name"          value={account.name} />
        <Row label="Domain"        value={account.billing_email} />
        <EditableRow label="Plan"   value={account.plan} onSave={save("plan")} />
        <EditableRow label="Tier"  value={account.tier} onSave={save("tier")} />
        <EditableRow label="Status" value={account.status}
          type="select"
          options={[
            { value: "active",    label: "Active" },
            { value: "inactive",  label: "Inactive" },
            { value: "churned",   label: "Churned" },
            { value: "suspended", label: "Suspended" },
          ]}
          displayValue={
            account.status === "active"
              ? <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-green-500 inline-block" />Active</span>
              : <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-slate-400 inline-block" />{account.status ?? "Unknown"}</span>
          }
          onSave={save("status")} forceShow />
        <Row label="Billing format" value={account.billing_format} />
        <Row label="MRR"           value={account.mrr > 0 ? `$${account.mrr.toLocaleString()}` : null} />
        <EditableRow label="CSM"   value={account.csm_name}  onSave={save("csm_name")} />
        <EditableRow label="OB Specialist" value={account.ob_specialist} onSave={save("ob_specialist")} />
      </Section>

      <Separator />

      {/* Notes & Contract */}
      <Section title="Notes & Contract">
        <EditableRow
          label="Notes"
          value={account.notes}
          type="textarea"
          onSave={save("notes")}
          forceShow
        />
        <EditableRow
          label="Contract start"
          value={account.contract_start}
          type="date"
          displayValue={account.contract_start ? new Date(account.contract_start).toLocaleDateString() : null}
          onSave={save("contract_start")}
          forceShow
        />
        <EditableRow
          label="Contract end"
          value={account.contract_end}
          type="date"
          displayValue={account.contract_end ? new Date(account.contract_end).toLocaleDateString() : null}
          onSave={save("contract_end")}
          forceShow
        />
      </Section>

      <Separator />

      {/* Chargebee */}
      <Section title="Chargebee">
        <Row label="Recurrent addon ID" value={
          account.chargebee_recurrent_addon_id
            ? <span className="font-mono text-xs">{account.chargebee_recurrent_addon_id}</span>
            : null
        } />
        <Row label="Delinquent" value={
          account.is_delinquent
            ? <span className="text-red-600 dark:text-red-400 font-medium">Yes</span>
            : "No"
        } forceShow />
      </Section>

      <Separator />

      {/* Limits */}
      <Section title="Limits">
        <EditableRow label="Seat limit"     value={account.seat_limit}     type="number" onSave={saveNum("seat_limit")}     forceShow />
        <EditableRow label="Stream limit"   value={account.stream_limit}   type="number" onSave={saveNum("stream_limit")}   forceShow />
        <EditableRow label="Campaign limit" value={account.campaign_limit} type="number" onSave={saveNum("campaign_limit")} forceShow />
        <EditableRow label="Thread limit"   value={account.thread_limit}   type="number" onSave={saveNum("thread_limit")}   forceShow />
        <EditableRow label="Search limit"   value={account.search_limit}   type="number" onSave={saveNum("search_limit")}   forceShow />
        <EditableRow label="Profile limit"  value={account.profile_limit}  type="number" onSave={saveNum("profile_limit")}  forceShow />
        <EditableRow label="Export limit"   value={account.export_limit}   type="number" onSave={saveNum("export_limit")}   forceShow />
      </Section>

      {/* Integrations */}
      <Separator />
      <Section title="Integrations">
        <EditableRow label="Shopify"     value={account.shopify_usage}     type="number" onSave={saveNum("shopify_usage")}     forceShow />
        <EditableRow label="Tracker"     value={account.tracker_usage}     type="number" onSave={saveNum("tracker_usage")}     forceShow />
        <EditableRow label="WooCommerce" value={account.woocommerce_usage} type="number" onSave={saveNum("woocommerce_usage")} forceShow />
        <EditableRow label="Klaviyo"     value={account.klaviyo_usage}     type="number" onSave={saveNum("klaviyo_usage")}     forceShow />
        <EditableRow label="PayPal"      value={account.paypal_usage}      type="number" onSave={saveNum("paypal_usage")}      forceShow />
      </Section>

      {/* Teams */}
      <Separator />
      <TeamsSection teams={teams} />

      {/* Contacts */}
      <Separator />
      <ContactsSection contacts={contacts} />
    </>
  );
}

function Section({ title, subtitle, children }: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const rows = (Array.isArray(children) ? children : [children]).filter(Boolean);
  if (rows.length === 0) return null;

  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="divide-y divide-border rounded-md border">
        {children}
      </div>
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

function TeamsSection({ teams }: { teams: Team[] }) {
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold">Teams ({teams.length})</h2>
      {teams.length === 0 ? (
        <p className="text-sm text-muted-foreground">No teams found.</p>
      ) : (
        <div className="divide-y divide-border rounded-md border">
          {teams.map((t) => (
            <div key={t.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
              <div>
                <Link to={`/teams/${t.id}`} className="font-medium text-primary hover:underline">
                  {t.name}
                </Link>
                {t.account_type && (
                  <span className="ml-2 text-xs text-muted-foreground">{t.account_type}</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{t.user_count} members</span>
                {t.archived && <Badge variant="secondary" className="text-xs">Archived</Badge>}
                {t.omniscient && <Badge variant="destructive" className="text-xs">Admin</Badge>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ContactsSection({ contacts }: { contacts: Contact[] }) {
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold">Contacts ({contacts.length})</h2>
      {contacts.length === 0 ? (
        <p className="text-sm text-muted-foreground">No contacts found.</p>
      ) : (
        <div className="divide-y divide-border rounded-md border">
          {contacts.map((c) => (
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
