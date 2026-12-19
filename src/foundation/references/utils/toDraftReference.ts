/**
 * The canonical reference of a draft's `stem` in drafts: `#<n>` or `#{<stem>}`.
 */
export function toDraftReference(stem: string): string {
  return /^\d+$/.test(stem) ? `#${stem}` : `#{${stem}}`;
}
