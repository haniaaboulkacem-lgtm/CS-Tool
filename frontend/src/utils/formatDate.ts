import { format, formatDistanceToNow, parseISO, differenceInDays } from "date-fns";

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  try {
    return format(parseISO(dateStr), "MMM d, yyyy");
  } catch {
    return dateStr;
  }
}

export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  try {
    return format(parseISO(dateStr), "MMM d, yyyy HH:mm");
  } catch {
    return dateStr;
  }
}

export function timeAgo(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  try {
    return formatDistanceToNow(parseISO(dateStr), { addSuffix: true });
  } catch {
    return dateStr;
  }
}

export function daysUntil(dateStr: string | null | undefined): number | null {
  if (!dateStr) return null;
  try {
    return differenceInDays(parseISO(dateStr), new Date());
  } catch {
    return null;
  }
}

export function isExpiringSoon(dateStr: string | null | undefined, days = 30): boolean {
  const d = daysUntil(dateStr);
  return d !== null && d >= 0 && d <= days;
}

export function isStale(dateStr: string | null | undefined, days = 90): boolean {
  if (!dateStr) return false;
  try {
    return differenceInDays(new Date(), parseISO(dateStr)) > days;
  } catch {
    return false;
  }
}
