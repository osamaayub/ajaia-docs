import type { DocLists, DocSummary } from "@/types";
import type { DocFilter, DocSort } from "../DashboardToolbar";

const matches = (d: DocSummary, q: string) => !q || d.title.toLowerCase().includes(q) || d.preview.toLowerCase().includes(q);

/** Filters, searches and sorts the two lists. Pure, so it is unit tested. */
export function selectDocuments(lists: DocLists, filter: DocFilter, query: string, sort: DocSort): DocSummary[] {
  const q = query.trim().toLowerCase();
  const pool = filter === "owned" ? lists.owned : filter === "shared" ? lists.shared : [...lists.owned, ...lists.shared];
  const found = pool.filter((d) => matches(d, q));
  return sort === "title"
    ? found.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base" }))
    : found.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
