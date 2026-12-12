/** The text as it stands without pending suggestions: proposed insertions out, proposed deletions kept. */
export function withoutSuggestions(html: string): string {
  return html
    .replace(/<ins\b[^>]*data-suggestion-id[^>]*>[\s\S]*?<\/ins>/g, "")
    .replace(/<del\b[^>]*data-suggestion-id[^>]*>([\s\S]*?)<\/del>/g, "$1");
}
