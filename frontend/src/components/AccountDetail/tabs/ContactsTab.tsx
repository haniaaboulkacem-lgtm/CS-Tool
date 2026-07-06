import { useState } from "react";
import { Search, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useContacts } from "@/hooks/useContacts";
import { formatDateTime, isStale } from "@/utils/formatDate";
import type { Contact } from "@/types";

export function ContactsTab({ accountId }: { accountId: string }) {
  const { data: contacts, isLoading } = useContacts(accountId);
  const [search, setSearch] = useState("");

  const filtered = contacts?.filter((c) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      c.full_name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.role ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="pt-4 space-y-3">
      <div className="relative max-w-xs">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input
          placeholder="Search contacts…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-8 h-8 text-sm"
        />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Last Login</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 5 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              : filtered?.length === 0
              ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No contacts found
                  </TableCell>
                </TableRow>
              )
              : filtered?.map((contact) => (
                <ContactRow key={contact.id} contact={contact} />
              ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function ContactRow({ contact }: { contact: Contact }) {
  const stale = isStale(contact.last_login, 90);

  return (
    <TableRow>
      <TableCell className="font-medium text-sm">{contact.full_name || "—"}</TableCell>
      <TableCell className="text-sm text-muted-foreground">{contact.email}</TableCell>
      <TableCell className="text-sm capitalize">{contact.role ?? "—"}</TableCell>
      <TableCell className="text-sm">
        <div className="flex items-center gap-1">
          {stale && <AlertCircle className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />}
          <span className={stale ? "text-amber-600 dark:text-amber-400" : ""}>
            {contact.last_login ? formatDateTime(contact.last_login) : <span className="text-muted-foreground">Never</span>}
          </span>
        </div>
      </TableCell>
      <TableCell>
        <Badge variant={contact.is_active ? "success" : "secondary"}>
          {contact.is_active ? "Active" : "Inactive"}
        </Badge>
      </TableCell>
    </TableRow>
  );
}
