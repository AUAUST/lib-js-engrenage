import {
  formatUncitableCitations,
  type CitationPolicy,
} from "#metalbrain/records";

/**
 * Fails when the comment `body` for the issue `reference` names cites what
 * `citations` finds uncitable.
 */
export async function checkCommentCitations(
  citations: CitationPolicy,
  reference: string,
  body: string,
): Promise<void> {
  const uncitable = await citations.findUncitableCitations(body);

  if (uncitable.length > 0) {
    throw new Error(
      `${reference}: ${formatUncitableCitations("the comment", uncitable, citations.lastingOption)}`,
    );
  }
}
