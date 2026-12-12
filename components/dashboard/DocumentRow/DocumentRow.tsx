import Link from "next/link";
import type { DocSummary } from "@/types";
import { formatUpdated } from "@/lib/format";
import { Icon, Menu, RoleBadge } from "@/components/ui";
import { docMenuActions, type DocActions } from "../DocumentCard";

/** One document in list view: title, access, owner, last modified, actions. */
export function DocumentRow({ doc, ...actions }: { doc: DocSummary } & DocActions) {
  return (
    <li className="flex items-center rounded-full hover:bg-[#e9eef6]">
      <Link href={`/docs/${doc.id}`} className="flex min-w-0 flex-1 items-center gap-4 px-4 py-2.5">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded bg-accent text-white">
          <Icon name="file" size={14} />
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{doc.title}</span>
        <span className="hidden w-28 shrink-0 sm:block"><RoleBadge role={doc.role} /></span>
        <span className="hidden w-36 shrink-0 truncate text-sm text-muted md:block">{doc.role === "owner" ? "me" : doc.ownerName}</span>
        <span className="w-28 shrink-0 text-right text-sm text-muted">{formatUpdated(doc.updatedAt)}</span>
      </Link>
      <span className="w-12 shrink-0 pr-2">
        <Menu label={`More actions for ${doc.title}`} trigger={<Icon name="more" size={18} />} actions={docMenuActions(doc, actions)} />
      </span>
    </li>
  );
}
