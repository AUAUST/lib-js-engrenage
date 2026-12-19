import { ShellSyntaxError } from "#foundation/shell";
import {
  formatUncitableCitations,
  type CitationPolicy,
} from "#metalbrain/records";
import {
  createGithubClient,
  resolveRepository,
} from "#tools/github/issues/api";
import { fetchIssue } from "#tools/github/issues/contract/operations/fetchIssue.ts";
import { parseGithubCommand } from "#tools/github/issues/contract/operations/parseGithubCommand.ts";
import { readGithubBody } from "#tools/github/issues/contract/operations/readGithubBody.ts";
import { checkIssueBody } from "#tools/github/issues/contract/utils/checkIssueBody.ts";
import { findContractMeaning } from "#tools/github/issues/contract/utils/findContractMeaning.ts";
import type {
  ContractNames,
  GithubWrite,
} from "#tools/github/issues/contract/types";
import type { Directory } from "#types";

async function checkWrite(
  write: GithubWrite,
  cwd: Directory,
  repositories: () => Promise<ReadonlyMap<string, string>>,
  contractNames: ContractNames,
  citations: CitationPolicy,
): Promise<string | undefined> {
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
            { root: cwd, repositories },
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
  command: string,
  cwd: Directory,
  repositories: () => Promise<ReadonlyMap<string, string>>,
  contractNames: ContractNames,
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
      const reason = await checkWrite(
        write,
        cwd,
        repositories,
        contractNames,
        citations,
      );

      return reason === undefined ? undefined : `${write.label}: ${reason}`;
    }),
  );

  return reasons.find((reason) => reason !== undefined);
}
