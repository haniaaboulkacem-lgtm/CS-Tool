export type FieldType = "text" | "number" | "boolean" | "date";

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
}

export interface OperatorDef {
  value: string;
  label: string;
  noValue?: boolean;
}

export interface ReportFilter {
  field: string;
  operator: string;
  value: string;
}

export interface ReportDefinition {
  id?: string;
  name: string;
  object_type: string;
  columns: string[];
  filters: ReportFilter[];
}

export const OBJECTS: { value: string; label: string }[] = [
  { value: "accounts", label: "Accounts" },
  { value: "contacts", label: "Contacts" },
  { value: "teams",    label: "Teams" },
];

export const OBJECT_FIELDS: Record<string, FieldDef[]> = {
  accounts: [
    { key: "name",              label: "Name",            type: "text" },
    { key: "plan",              label: "Plan",            type: "text" },
    { key: "tier",              label: "Tier",            type: "text" },
    { key: "status",            label: "Status",          type: "text" },
    { key: "mrr",               label: "MRR",             type: "number" },
    { key: "csm_name",          label: "CSM",             type: "text" },
    { key: "ob_specialist",     label: "OB Specialist",   type: "text" },
    { key: "is_delinquent",     label: "Delinquent",      type: "boolean" },
    { key: "contract_start",    label: "Contract Start",  type: "date" },
    { key: "contract_end",      label: "Contract End",    type: "date" },
    { key: "billing_email",     label: "Domain",          type: "text" },
    { key: "billing_format",    label: "Billing Format",  type: "text" },
    { key: "salesforce_id",     label: "Salesforce ID",   type: "text" },
    { key: "upfluence_id",      label: "Upfluence ID",    type: "text" },
    { key: "seat_limit",        label: "Seat Limit",      type: "number" },
    { key: "stream_limit",      label: "Stream Limit",    type: "number" },
    { key: "campaign_limit",    label: "Campaign Limit",  type: "number" },
    { key: "thread_limit",      label: "Thread Limit",    type: "number" },
    { key: "search_limit",      label: "Search Limit",    type: "number" },
    { key: "profile_limit",     label: "Profile Limit",   type: "number" },
    { key: "export_limit",      label: "Export Limit",    type: "number" },
    { key: "notes",             label: "Notes",           type: "text" },
  ],
  contacts: [
    { key: "full_name",         label: "Full Name",       type: "text" },
    { key: "email",             label: "Email",           type: "text" },
    { key: "first_name",        label: "First Name",      type: "text" },
    { key: "last_name",         label: "Last Name",       type: "text" },
    { key: "account_type",      label: "Role",            type: "text" },
    { key: "is_active",         label: "Active",          type: "boolean" },
    { key: "platform",          label: "Platform",        type: "text" },
    { key: "sso_issuer",        label: "SSO Issuer",      type: "text" },
    { key: "omniscient",        label: "Admin",           type: "boolean" },
    { key: "expires_at",        label: "Expires At",      type: "date" },
    { key: "email_validated_at",label: "Email Validated", type: "date" },
    { key: "deactivated_at",    label: "Deactivated At",  type: "date" },
    { key: "id",                label: "ID",              type: "text" },
  ],
  teams: [
    { key: "name",        label: "Name",     type: "text" },
    { key: "account_type",label: "Type",     type: "text" },
    { key: "archived",    label: "Archived", type: "boolean" },
    { key: "omniscient",  label: "Admin",    type: "boolean" },
    { key: "currency",    label: "Currency", type: "text" },
    { key: "user_count",  label: "Members",  type: "number" },
    { key: "id",          label: "ID",       type: "number" },
  ],
};

export const OPERATORS: Record<FieldType, OperatorDef[]> = {
  text: [
    { value: "ilike",        label: "contains" },
    { value: "eq",           label: "equals" },
    { value: "neq",          label: "not equals" },
    { value: "is_null",      label: "is empty",     noValue: true },
    { value: "is_not_null",  label: "is not empty", noValue: true },
  ],
  number: [
    { value: "eq",    label: "=" },
    { value: "neq",   label: "≠" },
    { value: "gt",    label: ">" },
    { value: "gte",   label: "≥" },
    { value: "lt",    label: "<" },
    { value: "lte",   label: "≤" },
    { value: "is_null", label: "is empty", noValue: true },
  ],
  boolean: [
    { value: "eq",  label: "is" },
  ],
  date: [
    { value: "gte",          label: "on or after" },
    { value: "lte",          label: "on or before" },
    { value: "gt",           label: "after" },
    { value: "lt",           label: "before" },
    { value: "eq",           label: "on" },
    { value: "is_null",      label: "is empty",     noValue: true },
    { value: "is_not_null",  label: "is not empty", noValue: true },
  ],
};

// Primary key per object (always fetched, used for detail links)
export const OBJECT_PK: Record<string, string> = {
  accounts: "upfluence_id",
  contacts: "id",
  teams:    "id",
};

export const OBJECT_DETAIL_PATH: Record<string, (pk: string) => string> = {
  accounts: (pk) => `/accounts/${pk}`,
  contacts: (pk) => `/contacts/${pk}`,
  teams:    (pk) => `/teams/${pk}`,
};

export function getField(objectType: string, key: string): FieldDef | undefined {
  return OBJECT_FIELDS[objectType]?.find((f) => f.key === key);
}

export function formatCellValue(value: unknown, type: FieldType): string {
  if (value === null || value === undefined) return "—";
  if (type === "boolean") return value ? "Yes" : "No";
  if (type === "date") return value ? new Date(value as string).toLocaleDateString() : "—";
  if (type === "number") return typeof value === "number" ? value.toLocaleString() : String(value);
  return String(value);
}
