import { ShellSyntaxError } from "#foundation/shell";
import { parseGithubCommand } from "#metalbrain/planning/issues/contract/operations/parseGithubCommand.ts";
import { readGithubBody } from "#metalbrain/planning/issues/contract/operations/readGithubBody.ts";
import { measureIssueWrite } from "#metalbrain/planning/issues/contract/utils/measureIssueWrite.ts";
import type { WordCaps } from "#metalbrain/facts";
import type { GithubWrite } from "#metalbrain/planning/issues/contract/types";
import type { WordCapFinding } from "#metalbrain/records";
import type { Directory } from "#types";

async function readMeasuredBody(
  write: GithubWrite,
  command: string,
  cwd: Directory,
): Promise<string> {
  const body = write.body === undefined
    ? undefined
    : await readGithubBody(write.body, cwd);

  // @debt a body piped from a draft, unreadable or missing when the hook runs is not read, so the whole command's text stands in for it
  return body ?? command;
}

/**
 * Measures the text each issue write of `command` sends against the word caps,
 * reading body files relative to `cwd`.
 */
export async function measureGithubCommand(
  command: string,
  cwd: Directory,
  wordCaps: WordCaps,
): Promise<WordCapFinding[]> {
  let writes;

  try {
    writes = parseGithubCommand(command);
  } catch (error) {
    if (error instanceof ShellSyntaxError) {
      return [];
    }

    throw error;
  }

  const findings = await Promise.all(
    writes.map(async (write) => {
      const body = await readMeasuredBody(write, command, cwd);

      return measureIssueWrite(
        write.label,
        write.action === "comment" ? "comment" : "body",
        body,
        wordCaps,
      );
    }),
  );

  return findings.flat();
}
