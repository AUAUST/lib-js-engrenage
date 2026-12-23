import { RequestError } from "@octokit/request-error";

import { isError } from "@auaust/toolkit/error";

import { issueBypassVariable } from "#metalbrain/planning/issues/contract/constants";

function hasRequestError(error: unknown): boolean {
  const seen = new Set<unknown>();

  for (
    let current = error;
    isError(current) && !seen.has(current);
    current = current.cause
  ) {
    if (current instanceof RequestError) {
      return true;
    }

    seen.add(current);
  }

  return false;
}

/**
 * The escape a failure of the `planning issue` command named `name` leaves an
 * agent, when a GitHub request failed in its causes.
 */
export function explainIssueBypass(
  name: string,
  error: unknown,
): string | undefined {
  if (!hasRequestError(error)) {
    return;
  }

  const command = `planning issue ${name}`;

  return `If this command fails from a defect of \`${command}\` itself, run the direct \`gh\` command it replaces with \`${issueBypassVariable}='${command}'\` in front of \`gh\`, which lets that one call past the issue guard.`;
}
