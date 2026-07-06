import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUpdateAccountBatch } from "@/hooks/useUpdateAccount";
import { pushAccountToApi } from "@/api/backend";
import type { Account } from "@/types";

interface Props {
  account: Account;
  open: boolean;
  onClose: () => void;
}

type FormState = {
  plan: string;
  tier: string;
  status: string;
  csm_name: string;
  ob_specialist: string;
  notes: string;
  contract_start: string;
  contract_end: string;
  seat_limit: string;
  stream_limit: string;
  campaign_limit: string;
  thread_limit: string;
  search_limit: string;
  profile_limit: string;
  export_limit: string;
  shopify_usage: string;
  tracker_usage: string;
  woocommerce_usage: string;
  klaviyo_usage: string;
  paypal_usage: string;
};

function toForm(account: Account): FormState {
  return {
    plan:             account.plan             ?? "",
    tier:             account.tier             ?? "",
    status:           account.status           ?? "",
    csm_name:         account.csm_name         ?? "",
    ob_specialist:    account.ob_specialist     ?? "",
    notes:            account.notes            ?? "",
    contract_start:   account.contract_start   ?? "",
    contract_end:     account.contract_end     ?? "",
    seat_limit:       String(account.seat_limit),
    stream_limit:     String(account.stream_limit),
    campaign_limit:   String(account.campaign_limit),
    thread_limit:     String(account.thread_limit),
    search_limit:     String(account.search_limit),
    profile_limit:    String(account.profile_limit),
    export_limit:     String(account.export_limit),
    shopify_usage:    String(account.shopify_usage),
    tracker_usage:    String(account.tracker_usage),
    woocommerce_usage: String(account.woocommerce_usage),
    klaviyo_usage:    String(account.klaviyo_usage),
    paypal_usage:     String(account.paypal_usage),
  };
}

const NUM_FIELDS = new Set([
  "seat_limit", "stream_limit", "campaign_limit", "thread_limit",
  "search_limit", "profile_limit", "export_limit",
  "shopify_usage", "tracker_usage", "woocommerce_usage", "klaviyo_usage", "paypal_usage",
]);

export function AccountEditDialog({ account, open, onClose }: Props) {
  const [form, setForm] = useState<FormState>(() => toForm(account));
  const [error, setError] = useState<string | null>(null);
  const [pushStatus, setPushStatus] = useState<"idle" | "pushing" | "pushed" | "push_failed">("idle");
  const { mutateAsync: updateBatch, isPending } = useUpdateAccountBatch(account.upfluence_id);
  const isWritable = account.upfluence_id === "122288";

  function field(name: keyof FormState) {
    return {
      value: form[name],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setForm((prev) => ({ ...prev, [name]: e.target.value })),
    };
  }

  async function handleSave() {
    setError(null);
    const original = toForm(account);
    const changed: Record<string, string | number | null> = {};

    for (const key of Object.keys(form) as (keyof FormState)[]) {
      if (form[key] !== original[key]) {
        const val = form[key];
        changed[key] = NUM_FIELDS.has(key)
          ? (val === "" ? null : Number(val))
          : (val === "" ? null : val);
      }
    }

    if (Object.keys(changed).length === 0) { onClose(); return; }

    try {
      await updateBatch(changed);

      if (isWritable) {
        setPushStatus("pushing");
        try {
          await pushAccountToApi(account.upfluence_id, changed as Record<string, unknown>);
          setPushStatus("pushed");
          setTimeout(() => { setPushStatus("idle"); onClose(); }, 1200);
        } catch (e) {
          setPushStatus("push_failed");
          setError(`Supabase saved. Upfluence API push failed: ${(e as Error).message}`);
        }
        return;
      }

      onClose();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function handleClose() {
    setForm(toForm(account));
    setError(null);
    setPushStatus("idle");
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit — {account.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-2">
          {/* Identity */}
          <FieldGroup title="Identity">
            <Field label="Plan">
              <Input {...field("plan")} />
            </Field>
            <Field label="Tier">
              <Input {...field("tier")} />
            </Field>
            <Field label="Status">
              <select
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                {...field("status")}
              >
                <option value="">—</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="churned">Churned</option>
                <option value="suspended">Suspended</option>
              </select>
            </Field>
            <Field label="CSM">
              <Input {...field("csm_name")} />
            </Field>
            <Field label="OB Specialist">
              <Input {...field("ob_specialist")} />
            </Field>
          </FieldGroup>

          {/* Notes & Contract */}
          <FieldGroup title="Notes & Contract">
            <Field label="Notes">
              <textarea
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[80px] resize-y focus:outline-none focus:ring-1 focus:ring-ring"
                {...field("notes")}
              />
            </Field>
            <Field label="Contract start">
              <Input type="date" {...field("contract_start")} />
            </Field>
            <Field label="Contract end">
              <Input type="date" {...field("contract_end")} />
            </Field>
          </FieldGroup>

          {/* Limits */}
          <FieldGroup title="Limits">
            <div className="grid grid-cols-2 gap-x-6 gap-y-3">
              {([
                ["Seat",     "seat_limit"],
                ["Stream",   "stream_limit"],
                ["Campaign", "campaign_limit"],
                ["Thread",   "thread_limit"],
                ["Search",   "search_limit"],
                ["Profile",  "profile_limit"],
                ["Export",   "export_limit"],
              ] as [string, keyof FormState][]).map(([label, key]) => (
                <Field key={key} label={label}>
                  <Input type="number" min={0} {...field(key)} />
                </Field>
              ))}
            </div>
          </FieldGroup>

          {/* Integrations */}
          <FieldGroup title="Integrations">
            <div className="grid grid-cols-2 gap-x-6 gap-y-3">
              {([
                ["Shopify",     "shopify_usage"],
                ["Tracker",     "tracker_usage"],
                ["WooCommerce", "woocommerce_usage"],
                ["Klaviyo",     "klaviyo_usage"],
                ["PayPal",      "paypal_usage"],
              ] as [string, keyof FormState][]).map(([label, key]) => (
                <Field key={key} label={label}>
                  <Input type="number" min={0} {...field(key)} />
                </Field>
              ))}
            </div>
          </FieldGroup>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}
        {pushStatus === "pushed" && (
          <p className="text-sm text-green-600">Saved to Supabase and pushed to Upfluence API.</p>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isPending || pushStatus === "pushing"}>Cancel</Button>
          <Button onClick={handleSave} disabled={isPending || pushStatus === "pushing"}>
            {isPending ? "Saving…" : pushStatus === "pushing" ? "Pushing to API…" : "Save changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function FieldGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{title}</h3>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[140px_1fr] items-center gap-3">
      <Label className="text-sm text-right text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
