/**
 * The refusal of a text of `subject` citing each of `citations`, none of which
 * its readers can resolve.
 */
export function formatUncitableCitations(
  subject: string,
  citations: readonly string[],
): string {
  const names = citations.map((citation) => `\`${citation}\``).join(", ");

  return `${subject} cites ${names}, which other checkouts or later sessions may lack: state what it holds instead, or list a path every checkout holds in \`agents.citations.lasting\``;
}
