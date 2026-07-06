import { useState } from "react";
import { Save, Edit2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LimitBar } from "@/components/LimitBar";
import { useUpdateNotes } from "@/hooks/useAccountDetail";
import { formatDate } from "@/utils/formatDate";
import type { Account } from "@/types";

function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${className ?? ""}`}
      {...props}
    />
  );
}

interface Props {
  account: Account;
}

const LIMITS = [
  { label: "Streams", usage: "stream_usage", limit: "stream_limit" },
  { label: "Campaigns", usage: "campaign_usage", limit: "campaign_limit" },
  { label: "Exports", usage: "export_usage", limit: "export_limit" },
  { label: "Threads", usage: "thread_usage", limit: "thread_limit" },
  { label: "Searches", usage: "search_usage", limit: "search_limit" },
  { label: "Profiles", usage: "profile_usage", limit: "profile_limit" },
  { label: "Seats", usage: "seat_usage", limit: "seat_limit" },
] as const;

const INTEGRATIONS = [
  { label: "Shopify", key: "shopify_usage" },
  { label: "Tracker", key: "tracker_usage" },
  { label: "WooCommerce", key: "woocommerce_usage" },
  { label: "Klaviyo", key: "klaviyo_usage" },
  { label: "Magento", key: "magento_usage" },
  { label: "PayPal", key: "paypal_usage" },
] as const;

export function OverviewTab({ account }: Props) {
  const [editingNotes, setEditingNotes] = useState(false);
  const [notes, setNotes] = useState(account.notes ?? "");
  const updateNotes = useUpdateNotes(account.upfluence_id);

  async function saveNotes() {
    await updateNotes.mutateAsync(notes);
    setEditingNotes(false);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-4">
      {/* Identity */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Identity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <Row label="Upfluence ID" value={<span className="font-mono text-xs">{account.upfluence_id}</span>} />
          <Row label="Name" value={account.name} />
          <Row label="Billing Email" value={account.billing_email} />
          <Row label="CSM Owner" value={(account.users as any)?.full_name} />
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-xs">Notes</span>
              <Button variant="ghost" size="sm" className="h-6 text-xs gap-1" onClick={() => setEditingNotes(!editingNotes)}>
                <Edit2 className="h-3 w-3" />
                {editingNotes ? "Cancel" : "Edit"}
              </Button>
            </div>
            {editingNotes ? (
              <div className="space-y-2">
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  placeholder="Add notes…"
                />
                <Button size="sm" onClick={saveNotes} disabled={updateNotes.isPending} className="gap-1 h-7">
                  <Save className="h-3 w-3" />
                  Save
                </Button>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground whitespace-pre-wrap">
                {account.notes || "No notes"}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Plan & Contract */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Plan & Contract</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <Row label="Plan" value={account.plan} />
          <Row label="Status" value={account.status} />
          <Row label="Contract Start" value={formatDate(account.contract_start)} />
          <Row label="Contract End" value={formatDate(account.contract_end)} />
          <Row label="Billing Format" value={account.billing_format} />
          <Row
            label="Chargebee Addon ID"
            value={account.chargebee_recurrent_addon_id
              ? <span className="font-mono text-xs">{account.chargebee_recurrent_addon_id}</span>
              : null}
          />
        </CardContent>
      </Card>

      {/* Limits & Usage */}
      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Limits & Usage</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {LIMITS.map((l) => (
              <LimitBar
                key={l.label}
                label={l.label}
                usage={account[l.usage] as number}
                limit={account[l.limit] as number}
              />
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Integrations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {INTEGRATIONS.map((i) => (
              <div key={i.label} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground text-xs">{i.label}</span>
                <span className="font-mono text-xs">
                  {(account[i.key] as number) > 0
                    ? (account[i.key] as number).toLocaleString()
                    : <span className="text-muted-foreground">—</span>}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm">{value ?? <span className="text-muted-foreground">—</span>}</span>
    </div>
  );
}
