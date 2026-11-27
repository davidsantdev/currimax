/** Guarda no navegador as últimas análises, para o usuário reencontrar o link. */
const KEY = "cp:recent-analyses";

export interface RecentAnalysis {
  id: string;
  createdAt: number;
  label: string;
}

export function loadRecent(): RecentAnalysis[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as RecentAnalysis[]) : [];
    return Array.isArray(list) ? list.filter((r) => r && typeof r.id === "string").slice(0, 10) : [];
  } catch {
    return [];
  }
}

export function saveRecent(entry: RecentAnalysis) {
  try {
    const list = [entry, ...loadRecent().filter((r) => r.id !== entry.id)].slice(0, 10);
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* armazenamento indisponível */
  }
}

export function removeRecent(id: string) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(loadRecent().filter((r) => r.id !== id)));
  } catch {
    /* noop */
  }
}
