import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Play, Save, Trash2, X, ExternalLink, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  useSavedReports, useSaveReport, useDeleteReport, useRunReport,
  type ReportDefinition,
} from "@/hooks/useReports";
import {
  OBJECTS, OBJECT_FIELDS, OPERATORS, OBJECT_PK, OBJECT_DETAIL_PATH,
  getField, formatCellValue,
  type ReportFilter,
} from "@/lib/reportFields";

function blankReport(): ReportDefinition {
  return { name: "Untitled report", object_type: "accounts", columns: ["name", "plan", "status", "mrr"], filters: [] };
}

export function ReportsPage() {
  const { data: savedReports = [], isLoading } = useSavedReports();
  const [draft, setDraft] = useState<ReportDefinition>(blankReport());
  const [runTarget, setRunTarget] = useState<ReportDefinition | null>(null);
  const [saveNameOpen, setSaveNameOpen] = useState(false);
  const [saveName, setSaveName] = useState("");

  const { mutateAsync: saveReport, isPending: saving } = useSaveReport();
  const { mutateAsync: deleteReport } = useDeleteReport();

  function loadReport(r: ReportDefinition) {
    setDraft({ ...r });
    setRunTarget(null);
  }

  function handleObjectChange(obj: string) {
    const defaultCols = OBJECT_FIELDS[obj]?.slice(0, 4).map((f) => f.key) ?? [];
    setDraft({ name: draft.name, object_type: obj, columns: defaultCols, filters: [] });
    setRunTarget(null);
  }

  function toggleColumn(key: string) {
    setDraft((d) => ({
      ...d,
      columns: d.columns.includes(key) ? d.columns.filter((c) => c !== key) : [...d.columns, key],
    }));
  }

  function addFilter() {
    const firstField = OBJECT_FIELDS[draft.object_type]?.[0];
    if (!firstField) return;
    const ops = OPERATORS[firstField.type];
    setDraft((d) => ({
      ...d,
      filters: [...d.filters, { field: firstField.key, operator: ops[0].value, value: "" }],
    }));
  }

  function updateFilter(i: number, patch: Partial<ReportFilter>) {
    setDraft((d) => {
      const filters = [...d.filters];
      filters[i] = { ...filters[i], ...patch };
      // Reset operator when field changes
      if (patch.field) {
        const fd = getField(d.object_type, patch.field);
        if (fd) filters[i].operator = OPERATORS[fd.type][0].value;
        filters[i].value = "";
      }
      return { ...d, filters };
    });
  }

  function removeFilter(i: number) {
    setDraft((d) => ({ ...d, filters: d.filters.filter((_, idx) => idx !== i) }));
  }

  async function handleSave() {
    const name = saveName.trim() || draft.name;
    await saveReport({ ...draft, name });
    setSaveNameOpen(false);
    setSaveName("");
    setDraft((d) => ({ ...d, name }));
  }

  return (
    <div className="flex h-[calc(100vh-3rem)]">
      {/* Sidebar */}
      <aside className="w-56 border-r flex flex-col flex-shrink-0">
        <div className="p-3 border-b flex items-center justify-between">
          <span className="text-sm font-semibold">Reports</span>
          <Button size="icon" variant="ghost" className="h-6 w-6" title="New report"
            onClick={() => { setDraft(blankReport()); setRunTarget(null); }}>
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-8 mx-3 my-1" />)
            : savedReports.length === 0
            ? <p className="text-xs text-muted-foreground p-3">No saved reports</p>
            : savedReports.map((r) => (
                <div key={r.id}
                  className={`flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-muted/50 text-sm group ${draft.id === r.id ? "bg-muted font-medium" : ""}`}
                  onClick={() => loadReport(r)}
                >
                  <span className="truncate flex-1">{r.name}</span>
                  <button className="opacity-0 group-hover:opacity-100 ml-1 flex-shrink-0"
                    onClick={(e) => { e.stopPropagation(); deleteReport(r.id!); }}>
                    <Trash2 className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                  </button>
                </div>
              ))}
        </div>
      </aside>

      {/* Builder + Results */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b space-y-4 overflow-y-auto" style={{ maxHeight: "55%" }}>
          {/* Report name + object */}
          <div className="flex items-center gap-3 flex-wrap">
            <Input
              value={draft.name}
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              className="h-8 text-sm font-medium w-56"
            />
            <select
              className="h-8 rounded-md border border-input bg-background px-2 text-sm"
              value={draft.object_type}
              onChange={(e) => handleObjectChange(e.target.value)}
            >
              {OBJECTS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <div className="ml-auto flex items-center gap-2">
              {saveNameOpen ? (
                <>
                  <Input
                    autoFocus
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                    placeholder={draft.name}
                    className="h-8 text-sm w-44"
                    onKeyDown={(e) => { if (e.key === "Enter") handleSave(); if (e.key === "Escape") setSaveNameOpen(false); }}
                  />
                  <Button size="sm" onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
                  <Button size="sm" variant="ghost" onClick={() => setSaveNameOpen(false)}><X className="h-3.5 w-3.5" /></Button>
                </>
              ) : (
                <>
                  <Button size="sm" variant="outline" className="gap-1.5"
                    onClick={() => { setSaveName(draft.name); setSaveNameOpen(true); }}>
                    <Save className="h-3.5 w-3.5" /> Save
                  </Button>
                  <Button size="sm" className="gap-1.5" onClick={() => setRunTarget({ ...draft })}>
                    <Play className="h-3.5 w-3.5" /> Run
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-[1fr_1fr] gap-4">
            {/* Column picker */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Columns</p>
              <div className="rounded-md border divide-y max-h-48 overflow-y-auto">
                {OBJECT_FIELDS[draft.object_type]?.map((f) => (
                  <label key={f.key} className="flex items-center gap-2.5 px-3 py-1.5 cursor-pointer hover:bg-muted/40 text-sm">
                    <input
                      type="checkbox"
                      checked={draft.columns.includes(f.key)}
                      onChange={() => toggleColumn(f.key)}
                      className="rounded"
                    />
                    <span>{f.label}</span>
                    <span className="ml-auto text-xs text-muted-foreground">{f.type}</span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">{draft.columns.length} column{draft.columns.length !== 1 ? "s" : ""} selected</p>
            </div>

            {/* Filters */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Filters</p>
              <div className="space-y-1.5">
                {draft.filters.map((f, i) => (
                  <FilterRow
                    key={i}
                    filter={f}
                    objectType={draft.object_type}
                    onChange={(patch) => updateFilter(i, patch)}
                    onRemove={() => removeFilter(i)}
                  />
                ))}
                <Button size="sm" variant="outline" className="gap-1.5 w-full" onClick={addFilter}>
                  <Plus className="h-3.5 w-3.5" /> Add filter
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-auto p-4">
          {runTarget ? (
            <ReportResults report={runTarget} />
          ) : (
            <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
              Click <strong className="mx-1">Run</strong> to see results
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterRow({ filter, objectType, onChange, onRemove }: {
  filter: ReportFilter;
  objectType: string;
  onChange: (patch: Partial<ReportFilter>) => void;
  onRemove: () => void;
}) {
  const fieldDef = getField(objectType, filter.field);
  const ops = fieldDef ? OPERATORS[fieldDef.type] : [];
  const currentOp = ops.find((o) => o.value === filter.operator);

  return (
    <div className="flex items-center gap-1.5">
      <select
        className="h-7 flex-1 rounded-md border border-input bg-background px-2 text-xs"
        value={filter.field}
        onChange={(e) => onChange({ field: e.target.value })}
      >
        {OBJECT_FIELDS[objectType]?.map((f) => (
          <option key={f.key} value={f.key}>{f.label}</option>
        ))}
      </select>

      <select
        className="h-7 w-28 rounded-md border border-input bg-background px-2 text-xs"
        value={filter.operator}
        onChange={(e) => onChange({ operator: e.target.value })}
      >
        {ops.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>

      {!currentOp?.noValue && (
        fieldDef?.type === "boolean" ? (
          <select
            className="h-7 w-20 rounded-md border border-input bg-background px-2 text-xs"
            value={filter.value}
            onChange={(e) => onChange({ value: e.target.value })}
          >
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        ) : (
          <Input
            type={fieldDef?.type === "date" ? "date" : fieldDef?.type === "number" ? "number" : "text"}
            value={filter.value}
            onChange={(e) => onChange({ value: e.target.value })}
            className="h-7 text-xs w-28"
            placeholder="value"
          />
        )
      )}

      <button onClick={onRemove} className="text-muted-foreground hover:text-destructive">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function ReportResults({ report }: { report: ReportDefinition }) {
  const { data = [], isLoading, error } = useRunReport(report);
  const pk = OBJECT_PK[report.object_type];
  const detailPath = OBJECT_DETAIL_PATH[report.object_type];
  const fields = OBJECT_FIELDS[report.object_type] ?? [];

  function exportCsv() {
    if (!data.length) return;
    const keys = report.columns;
    const labels = keys.map((k) => fields.find((f) => f.key === k)?.label ?? k);
    const csv = [
      labels.join(","),
      ...data.map((row) =>
        keys.map((k) => {
          const fd = getField(report.object_type, k);
          const v = fd ? formatCellValue(row[k], fd.type) : String(row[k] ?? "");
          return v.includes(",") || v.includes('"') ? `"${v.replace(/"/g, '""')}"` : v;
        }).join(",")
      ),
    ].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `${report.name.replace(/\s+/g, "_")}.csv`;
    a.click();
  }

  if (error) return <p className="text-sm text-destructive">{(error as Error).message}</p>;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {isLoading ? "Loading…" : `${data.length.toLocaleString()} row${data.length !== 1 ? "s" : ""}`}
        </p>
        <Button size="sm" variant="outline" className="gap-1.5" onClick={exportCsv} disabled={isLoading || !data.length}>
          <Download className="h-3.5 w-3.5" /> Export CSV
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {report.columns.map((key) => {
                const fd = fields.find((f) => f.key === key);
                return <TableHead key={key}>{fd?.label ?? key}</TableHead>;
              })}
              <TableHead className="w-8" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={i}>
                    {report.columns.map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>)}
                    <TableCell />
                  </TableRow>
                ))
              : data.length === 0
              ? <TableRow><TableCell colSpan={report.columns.length + 1} className="text-center py-10 text-muted-foreground">No results</TableCell></TableRow>
              : data.map((row, i) => (
                  <TableRow key={i} className="hover:bg-muted/50">
                    {report.columns.map((key) => {
                      const fd = getField(report.object_type, key);
                      return (
                        <TableCell key={key} className="text-sm">
                          {fd ? formatCellValue(row[key], fd.type) : String(row[key] ?? "—")}
                        </TableCell>
                      );
                    })}
                    <TableCell>
                      {row[pk] && (
                        <Link to={detailPath(String(row[pk]))} className="text-muted-foreground hover:text-primary">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
