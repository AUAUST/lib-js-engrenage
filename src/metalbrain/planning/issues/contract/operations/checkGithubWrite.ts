import { ShellSyntaxError } from "#foundation/shell";
import {
  createGithubClient,
  resolveRepository,
} from "#metalbrain/planning/issues/api";
import { fetchIssue } from "#metalbrain/planning/issues/contract/operations/fetchIssue.ts";
import { parseGithubCommand } from "#metalbrain/planning/issues/contract/operations/parseGithubCommand.ts";
import { readGithubBody } from "#metalbrain/planning/issues/contract/operations/readGithubBody.ts";
import { checkIssueBody } from "#metalbrain/planning/issues/contract/utils/checkIssueBody.ts";
import { findContractMeaning } from "#metalbrain/planning/issues/contract/utils/findContractMeaning.ts";
import {
  formatUncitableCitations,
  type CitationPolicy,
} from "#metalbrain/records";
import type { GithubWrite } from "#metalbrain/planning/issues/contract/types";
import type { PlanningHost } from "#metalbrain/planning/issues/host";
import type { Directory } from "#types";

type PlanningWriteHost = Pick<PlanningHost, "git" | "options">;

async function checkWrite(
  { git, options }: PlanningWriteHost,
  write: GithubWrite,
  cwd: Directory,
  citations: CitationPolicy,
): Promise<string | undefined> {
  const { contract: contractNames, repositories } = options;

  if (write.body === undefined) {
    return;
  }

  const body = await readGithubBody(write.body, cwd);

  if (body === undefined && "path" in write.body) {
    return `the body file \`${write.body.path}\` does not exist when the hook runs, before the command: write it in an earlier call`;
  }

  if (body === undefined) {
    return "the hook reads only a literal `--body` or `-f body=` value, a literal `--body-file` or `-F body=@` path (after literal `cd`s), or a heredoc, here-string or `cat` pipe into `--body-file -` or `-F body=@-`; variables, substitutions and other pipes cannot be checked";
  }

  const uncitable = await citations.findUncitableCitations(body);

  if (uncitable.length > 0) {
    return formatUncitableCitations("the body", uncitable);
  }

  if (write.action === "comment") {
    return;
  }

  const issue = write.action === "edit" && write.number !== undefined
    ? await fetchIssue(
        {
          repository: await resolveRepository(
            {
              git,
              root: cwd,
              repositories,
            },
            write.repository,
          ),
          client: await createGithubClient(),
          contractNames,
        },
        write.number,
      )
    : undefined;

  const findings = checkIssueBody(
    body,
    findContractMeaning(contractNames, issue?.type),
    contractNames,
    issue?.subIssues.length ?? 0,
  );

  return findings.length === 0
    ? undefined
    : `the issue body breaks the issue contract:\n${findings
        .map(({ message }) => {
          return `- ${message}`;
        })
        .join("\n")}`;
}

export async function checkGithubWrite(
  host: PlanningWriteHost,
  command: string,
  cwd: Directory,
  citations: CitationPolicy,
): Promise<string | undefined> {
  let writes;

  try {
    writes = parseGithubCommand(command);
  } catch (error) {
    if (error instanceof ShellSyntaxError) {
      return `the command is not valid shell: ${error.message}`;
    }

    throw error;
  }

  const reasons = await Promise.all(
    writes.map(async (write) => {
      const reason = await checkWrite(host, write, cwd, citations);

      return reason === undefined ? undefined : `${write.label}: ${reason}`;
    }),
  );

  return reasons.find((reason) => reason !== undefined);
}
