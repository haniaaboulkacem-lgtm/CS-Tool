import { Link } from "react-router-dom";
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  useDashboardStats, useAccountsByPlan, useAccountsByStatus,
  useAccountsByTier, useMrrByPlan, useUpcomingRenewals,
} from "@/hooks/useDashboard";

const COLORS = ["#6366f1","#22c55e","#f59e0b","#ef4444","#8b5cf6","#14b8a6","#f97316","#ec4899","#64748b","#0ea5e9"];

export function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: byPlan = [] } = useAccountsByPlan();
  const { data: byStatus = [] } = useAccountsByStatus();
  const { data: byTier = [] } = useAccountsByTier();
  const { data: mrrByPlan = [] } = useMrrByPlan();
  const { data: renewals = [] } = useUpcomingRenewals();

  return (
    <main className="p-4 lg:p-6 space-y-6 max-w-screen-2xl mx-auto">
      <h2 className="text-lg font-semibold">Dashboard</h2>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard label="Total accounts"  value={stats?.total_accounts}   loading={statsLoading} />
        <StatCard label="Active"          value={stats?.active_accounts}  loading={statsLoading} color="text-green-600" />
        <StatCard label="Total MRR"       value={stats?.total_mrr != null ? `$${stats.total_mrr.toLocaleString()}` : undefined} loading={statsLoading} color="text-indigo-600" />
        <StatCard label="Delinquent"      value={stats?.delinquent_count} loading={statsLoading} color={stats?.delinquent_count ? "text-red-600" : undefined} />
        <StatCard label="Contacts"        value={stats?.total_contacts}   loading={statsLoading} />
        <StatCard label="Renewals ≤60d"   value={stats?.expiring_soon}    loading={statsLoading} color={stats?.expiring_soon ? "text-amber-600" : undefined} />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Accounts by Plan">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byPlan} margin={{ left: -10 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-25} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" name="Accounts" radius={[4,4,0,0]}>
                {byPlan.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Accounts by Status">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={byStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {byStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Accounts by Tier">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byTier} layout="vertical" margin={{ left: 10 }}>
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={90} />
              <Tooltip />
              <Bar dataKey="value" name="Accounts" radius={[0,4,4,0]}>
                {byTier.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="MRR by Plan">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={mrrByPlan} margin={{ left: 10 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-25} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, "MRR"]} />
              <Bar dataKey="mrr" name="MRR" radius={[4,4,0,0]}>
                {mrrByPlan.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Upcoming renewals */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Upcoming Renewals (next 60 days) — {renewals.length} accounts</h3>
        {renewals.length === 0 ? (
          <p className="text-sm text-muted-foreground">No renewals in the next 60 days.</p>
        ) : (
          <div className="rounded-md border divide-y divide-border text-sm">
            {renewals.map((a) => (
              <div key={a.upfluence_id} className="grid grid-cols-[1fr_auto_auto_auto_auto] items-center px-4 py-2.5 gap-4">
                <Link to={`/accounts/${a.upfluence_id}`} className="font-medium text-primary hover:underline truncate">
                  {a.name}
                </Link>
                <span className="text-muted-foreground text-xs">{a.plan ?? "—"}</span>
                <span className="text-muted-foreground text-xs">{a.csm_name ?? "—"}</span>
                <span className="font-medium text-xs">{a.mrr > 0 ? `$${a.mrr.toLocaleString()}` : "—"}</span>
                <span className={`text-xs font-medium ${daysUntil(a.contract_end!) <= 14 ? "text-red-600" : "text-amber-600"}`}>
                  {formatDate(a.contract_end!)} ({daysUntil(a.contract_end!)}d)
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function StatCard({ label, value, loading, color }: { label: string; value?: string | number; loading?: boolean; color?: string }) {
  return (
    <div className="rounded-lg border bg-card p-4 space-y-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      {loading ? (
        <Skeleton className="h-7 w-20" />
      ) : (
        <p className={`text-2xl font-bold ${color ?? ""}`}>{value ?? "—"}</p>
      )}
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border bg-card p-4 space-y-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      {children}
    </div>
  );
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function daysUntil(d: string) {
  return Math.ceil((new Date(d).getTime() - Date.now()) / 86400000);
}
