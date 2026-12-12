"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DEFAULT_DOC_TITLE, DOC_TEMPLATES, FEATURED_TEMPLATES, TEMPLATE_CATEGORIES, type DocTemplate } from "@/config";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { readRecentTemplates, rememberTemplate } from "@/lib/prefs";
import { Glyph, useToast } from "@/components/ui";
import { BlankPageIcon, TemplateTile } from "../TemplateTile";

/** The template gallery, opened in place on the home screen like a word processor's: a back arrow
 * and title for a header, the templates used most recently (the featured ones until there are any),
 * then every template grouped by category, with bigger pages. Picking one creates the document. */
export function TemplateGallery({ onBack }: { onBack: () => void }) {
  const router = useRouter();
  const toast = useToast();
  // While one is being created the others wait, and its tile says so.
  const [creating, setCreating] = useState<string | null>(null);
  // Read after mount: the list lives in this browser's storage, which the server can't see.
  const [recent, setRecent] = useState<DocTemplate[] | null>(null);
  useEffect(() => {
    const byId = new Map(DOC_TEMPLATES.map((t) => [t.id, t]));
    setRecent(readRecentTemplates().flatMap((id) => byId.get(id) ?? []));
  }, []);

  async function create(template?: DocTemplate) {
    setCreating(template?.id ?? "blank");
    try {
      const { id } = await api.post<{ id: string }>(endpoints.documents, {
        title: template?.title ?? DEFAULT_DOC_TITLE,
        content: template?.html ?? "",
      });
      if (template) rememberTemplate(template.id);
      router.push(`/docs/${id}`);
    } catch (e) {
      toast(errorMessage(e), "error");
      setCreating(null);
    }
  }

  const tile = (t: DocTemplate, size: "md" | "lg") => (
    <li key={t.id}>
      <TemplateTile
        size={size}
        name={creating === t.id ? "Creating..." : t.name}
        variant={t.variant}
        html={t.html}
        ariaLabel={`New document from template: ${t.name}`}
        disabled={creating !== null}
        onClick={() => create(t)}
      />
    </li>
  );
  const categories = TEMPLATE_CATEGORIES.map((c) => ({ title: c, templates: DOC_TEMPLATES.filter((t) => t.category === c) })).filter((s) => s.templates.length);
  const firstTitle = recent?.length ? "Recently used templates" : "Start a new document";

  return (
    <div className="min-h-dvh bg-strip">
      <header className="sticky top-0 z-30 bg-sheet">
        <div className="flex h-16 items-center gap-2 px-1 sm:gap-6 sm:px-3">
          <button type="button" onClick={onBack} aria-label="Back to documents" title="Back to documents" className="icon-btn h-12 w-12 text-ink">
            <Glyph name="arrowBack" />
          </button>
          <h1 className="text-lg text-ink">Template gallery</h1>
        </div>
      </header>

      <main className="mx-auto max-w-home px-4 pb-10 sm:px-6 lg:px-0">
        <section aria-label={firstTitle}>
          <h2 className="flex h-14 items-center pl-2 text-base text-ink sm:h-16">{firstTitle}</h2>
          <ul className="flex flex-wrap gap-x-3 gap-y-5 sm:gap-x-[1.1875rem]">
            <li>
              <TemplateTile
                name={creating === "blank" ? "Creating..." : "Blank document"}
                icon={<BlankPageIcon />}
                disabled={creating !== null}
                onClick={() => create()}
              />
            </li>
            {(recent?.length ? recent : FEATURED_TEMPLATES).slice(0, 5).map((t) => tile(t, "md"))}
          </ul>
        </section>
        {categories.map((s) => (
          <section key={s.title} aria-label={s.title} className="mt-6">
            <h2 className="flex h-14 items-center pl-2 text-base text-ink sm:h-16">{s.title}</h2>
            <ul className="flex flex-wrap gap-x-3 gap-y-5 sm:gap-x-4">{s.templates.map((t) => tile(t, "lg"))}</ul>
          </section>
        ))}
      </main>
    </div>
  );
}
