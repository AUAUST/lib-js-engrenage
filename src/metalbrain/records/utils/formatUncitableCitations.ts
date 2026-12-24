/**
 * The refusal of a text of `subject` citing each of `citations`, none of which
 * its readers can resolve, `lastingOption` naming where the host lists the
 * paths every checkout holds.
 */
export function formatUncitableCitations(
  subject: string,
  citations: readonly string[],
  lastingOption: string,
): string {
  const names = citations.map((citation) => `\`${citation}\``).join(", ");

  return `${subject} cites ${names}, which other checkouts or later sessions may lack: state what it holds instead, or list a path every checkout holds in ${lastingOption}`;
}
