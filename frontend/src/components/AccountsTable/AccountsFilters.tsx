import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useFilterStore } from "@/stores/useFilterStore";
import { useAccountFilterOptions } from "@/hooks/useAccounts";

export function AccountsFilters() {
  const {
    search, plan, status, isDelinquent,
    setSearch, setPlan, setStatus, setIsDelinquent,
    reset, hasActiveFilters,
  } = useFilterStore();

  const { data: options } = useAccountFilterOptions();
  const [localSearch, setLocalSearch] = useState(search);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setSearch(localSearch), 300);
    return () => clearTimeout(t);
  }, [localSearch]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative flex-1 min-w-48">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input
          placeholder="Search name, ID, email…"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          className="pl-8 h-8 text-sm"
        />
      </div>

      <Select value={plan || "_all"} onValueChange={(v) => setPlan(v === "_all" ? "" : v)}>
        <SelectTrigger className="w-36 h-8 text-sm">
          <SelectValue placeholder="All plans" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="_all">All plans</SelectItem>
          {options?.plans.map((p) => (
            <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={status || "_all"} onValueChange={(v) => setStatus(v === "_all" ? "" : v)}>
        <SelectTrigger className="w-36 h-8 text-sm">
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="_all">All statuses</SelectItem>
          {options?.statuses.map((s) => (
            <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex items-center gap-1.5">
        <Switch
          id="delinquent-filter"
          checked={isDelinquent}
          onCheckedChange={setIsDelinquent}
        />
        <Label htmlFor="delinquent-filter" className="text-sm cursor-pointer">
          Delinquent only
        </Label>
      </div>

      {hasActiveFilters() && (
        <Button variant="ghost" size="sm" onClick={reset} className="h-8 text-xs gap-1">
          <X className="h-3 w-3" />
          Reset
        </Button>
      )}
    </div>
  );
}
