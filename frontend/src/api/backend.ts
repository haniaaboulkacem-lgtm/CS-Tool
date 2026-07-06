const API_URL = import.meta.env.VITE_API_URL as string;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export interface SyncResponse {
  sync_log_id: string;
  status: string;
  message: string;
}

export const triggerSyncContacts = () =>
  request<SyncResponse>("/sync/contacts", { method: "POST" });

export const pushAccountToApi = (upfluenceId: string, fields: Record<string, unknown>) =>
  request<{ status: string; result: unknown }>(`/sync/push/${upfluenceId}`, {
    method: "POST",
    body: JSON.stringify({ fields }),
  });

export const checkHealth = () =>
  request<{ status: string }>("/health");
