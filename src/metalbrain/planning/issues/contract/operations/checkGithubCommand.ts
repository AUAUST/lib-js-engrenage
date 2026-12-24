import { ShellSyntaxError } from "#foundation/shell";
import { checkGithubWrite } from "#metalbrain/planning/issues/contract/operations/checkGithubWrite.ts";
import { parseDirectIssueCalls } from "#metalbrain/planning/issues/contract/operations/parseDirectIssueCalls.ts";
import type { DirectIssueCall } from "#metalbrain/planning/issues/contract/types";
import type { PlanningHost } from "#metalbrain/planning/issues/host";
import type { CitationPolicy } from "#metalbrain/records";
import type { Directory } from "#types";

const tool = "pnpm metalbrain planning issue";

const readOptions = {
  "--tree": "; `--tree` reads its whole sub-issue tree",
  "--comments": "; `--comments` prints its comments, each with its id and file",
} as const;

function describeRefusal({
  kind,
  option,
}: Pick<DirectIssueCall, "kind" | "option">): string {
  switch (kind) {
    case "read": {
      return `read issues with \`${tool} read <ref> [sections]\`, which prints its gist and body, or the named sections${option === undefined ? "" : readOptions[option]}`;
    }
    case "search": {
      return `search and list issues with \`${tool} search [query] [--state open|closed|all] [--repo <repo>]\``;
    }
    case "create": {
      return `create issues as drafts with \`${tool} create <type>\` and publish them with \`${tool} publish <refs>\`, which set the type and fields`;
    }
    case "edit": {
      return `claim issues with \`${tool} claim <refs>\`, edit their drafts and publish them with \`${tool} publish <refs>\`, which write the body, title, labels, type, fields, state, sub-issues and blocked-by`;
    }
    case "comment": {
      return `post comments with \`${tool} comment <ref> --body-file <file>\`, and replace one with \`--edit <id>\``;
    }
    case "close": {
      return `close issues with \`${tool} close <ref> [--reason completed|not planned|duplicate] [--duplicate-of <ref>] [--comment <text>]\``;
    }
    case "user": {
      return "only the user deletes, transfers, locks, pins or develops issues, or deletes comments: ask them";
    }
  }
}

/**
 * Judges a command's direct `gh` issue calls: refuses each one without the escape
 * marker, naming the tool command serving it, and each bypassed text write sent
 * through `--input` or GraphQL, naming the `gh issue` form the checks read; then
 * checks every issue write against the issue contract and `citations`.
 *
 * @returns The reason to deny the command, or `undefined` to let it run.
 */
export async function checkGithubCommand(
  host: Pick<PlanningHost, "git" | "options" | "repositoryOption">,
  command: string,
  cwd: Directory,
  citations: CitationPolicy,
): Promise<string | undefined> {
  let calls;

  try {
    calls = parseDirectIssueCalls(command);
  } catch (error) {
    if (error instanceof ShellSyntaxError) {
      return `the command is not valid shell: ${error.message}`;
    }

    throw error;
  }

  const refused = calls.find(({ bypass }) => bypass === undefined);

  if (refused !== undefined) {
    return `${refused.label}: ${describeRefusal(refused)}`;
  }

  const unjudged = calls.find(({ judgedForm }) => judgedForm !== undefined);

  if (unjudged?.judgedForm !== undefined) {
    return `${unjudged.label}: the issue contract and word caps judge an issue body, title or comment only when \`${unjudged.judgedForm}\` writes it: write it that way`;
  }

  return checkGithubWrite(host, command, cwd, citations);
}
