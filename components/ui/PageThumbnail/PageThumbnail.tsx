/** A miniature page that renders real document HTML (already sanitized on the server). */
export function PageThumbnail({ html, emptyLabel = "Empty document" }: { html: string; emptyLabel?: string }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-sheet" aria-hidden="true" inert>
      {html ? (
        <div
          className="doc-preview pointer-events-none absolute left-0 top-0 w-[400%] origin-top-left scale-[0.25] px-[72px] py-[64px]"
          style={{ minHeight: 0 }}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <p className="p-4 text-[11px] italic text-muted">{emptyLabel}</p>
      )}
    </div>
  );
}
