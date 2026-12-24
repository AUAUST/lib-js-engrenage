import {
  locateIssue,
  parseIssueReference,
  type ReferenceContext,
} from "#foundation/references";
import type { IssueParser } from "#metalbrain/runtimes/ports";

/**
 * Reads the issue of a brief's `Issue:` line, in any form one takes.
 */
export function createIssueParser(context: ReferenceContext): IssueParser {
  return async (value) => {
    const reference = parseIssueReference(value);

    return reference === undefined
      ? undefined
      : locateIssue(reference, context);
  };
}
