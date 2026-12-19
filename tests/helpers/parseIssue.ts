import { createIssueParser } from "#tools/metalbrain";

/**
 * The parser of a brief's `Issue:` lines in `acme/project`, which registers
 * no repository.
 */
export const parseIssue = createIssueParser({
  repository: () => Promise.resolve("acme/project"),
  registry: () => Promise.resolve(new Map()),
});
