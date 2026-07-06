import { useState } from "react";
import { Pencil, Check, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type FieldType = "text" | "date" | "number" | "textarea" | "select";

interface Option { value: string; label: string }

interface EditableRowProps {
  label: string;
  value: string | number | null | undefined;
  displayValue?: React.ReactNode;
  type?: FieldType;
  options?: Option[];
  onSave: (value: string | null) => Promise<void>;
  forceShow?: boolean;
  className?: string;
}

export function EditableRow({
  label,
  value,
  displayValue,
  type = "text",
  options,
  onSave,
  forceShow = false,
  className,
}: EditableRowProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value != null ? String(value) : "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      await onSave(draft.trim() || null);
      setEditing(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setDraft(value != null ? String(value) : "");
    setEditing(false);
    setError(null);
  }

  if (!forceShow && !editing && (value === null || value === undefined || value === "")) return null;

  return (
    <div className={cn("grid grid-cols-[180px_1fr] items-start px-4 py-2.5 text-sm group", className)}>
      <span className="text-muted-foreground pt-0.5">{label}</span>

      {editing ? (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-start gap-2">
            {type === "textarea" ? (
              <textarea
                className="flex-1 text-sm border rounded-md px-2.5 py-1.5 min-h-[80px] resize-y bg-background focus:outline-none focus:ring-1 focus:ring-ring"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                autoFocus
              />
            ) : type === "select" && options ? (
              <select
                className="flex-1 text-sm border rounded-md px-2.5 h-8 bg-background focus:outline-none focus:ring-1 focus:ring-ring"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                autoFocus
              >
                <option value="">—</option>
                {options.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            ) : (
              <Input
                type={type}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="h-7 text-sm"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSave();
                  if (e.key === "Escape") handleCancel();
                }}
              />
            )}
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7 flex-shrink-0"
              onClick={handleSave}
              disabled={saving}
            >
              <Check className="h-3.5 w-3.5 text-green-600" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7 flex-shrink-0"
              onClick={handleCancel}
            >
              <X className="h-3.5 w-3.5 text-destructive" />
            </Button>
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
      ) : (
        <div className="flex items-center gap-2 min-h-[1.5rem]">
          <span className="font-medium">
            {displayValue ?? (value != null && value !== "" ? value : (
              <span className="text-muted-foreground italic text-xs">—</span>
            ))}
          </span>
          <button
            className="opacity-0 group-hover:opacity-60 hover:!opacity-100 transition-opacity"
            onClick={() => { setDraft(value != null ? String(value) : ""); setEditing(true); }}
            title={`Edit ${label}`}
          >
            <Pencil className="h-3 w-3 text-muted-foreground" />
          </button>
        </div>
      )}
    </div>
  );
}
