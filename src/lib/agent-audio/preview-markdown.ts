/**
 * Normalize line endings for markdown preview (remark-breaks handles single \\n).
 * If you temporarily replace `\\n` with a visible sentinel (e.g. `'76'`) you should
 * see that in the rendered output — that confirms this runs before ReactMarkdown.
 */
export function normalizePreviewMarkdownSource(raw: string): string {
  return raw.replace(/\r\n/g, '\n')
}
