import { describeThrown } from "#foundation/thrown";
import {
  checkDraftFile,
  checkIssue,
  createGithubClient,
  isBlockingFinding,
  isMissingResource,
  resolveIssueCheckouts,
  type IssueAudience,
} from "#metalbrain/planning";
import {
  findBriefLevel,
  readBriefLines,
  thoroughnessLevels,
} from "#metalbrain/runtimes";
import { createReferenceContext } from "#tools/metalbrain/operations/createReferenceContext.ts";
import { loadPlanningHost } from "#tools/metalbrain/operations/loadPlanningHost.ts";
import { createIssueParser } from "#tools/metalbrain/utils/createIssueParser.ts";
import { readLinkedCheckouts } from "#tools/pnpm";
import type { LoadedConfig } from "#project/config";
import type { Directory } from "#types";

const workLinePattern = /^[ \t]*(Issue|Draft):/gm;

function formatFindings(
  subject: string,
  role: string,
  messages: readonly string[],
) {
  return `${subject} is not ready for a ${role}; settle each point, or leave it out of the brief:\n${messages
    .map((message) => `- ${message}`)
    .join("\n")}`;
}

async function explainReadFailure(
  error: unknown,
  repository: string,
  repositories: () => Promise<ReadonlyMap<string, string>>,
) {
  const reason = describeThrown(error);

  if (!isMissingResource(error)) {
    return reason;
  }

  const registry = await repositories();

  const registered = [...registry.values()];

  const known = registered.some((name) => {
    return name.toLowerCase() === repository.toLowerCase();
  });

  return known
    ? reason
    : `${reason}; \`${repository}\` is not a registered repository: ${registered.join(", ") || "none"}`;
}

async function createIssueChecker(
  config: LoadedConfig,
  role: IssueAudience,
  root: Directory,
) {
  const {
    git,
    options: { contract: contractNames, repositories },
  } = await loadPlanningHost(config);

  const linked = await readLinkedCheckouts(root);

  const checkouts = await resolveIssueCheckouts(
    {
      git,
      root,
      repositories,
      linked,
    },
    [],
  );

  // @debt short names resolve against the caller's registry, while the stop hook of an agent dispatched to another checkout reads that checkout's
  const parseIssue = createIssueParser(
    createReferenceContext(root, () => config),
  );

  return async (value: string): Promise<string | undefined> => {
    let issue;

    try {
      issue = await parseIssue(value);
    } catch (error) {
      return `\`Issue: ${value}\` could not be resolved: ${describeThrown(error)}`;
    }

    if (issue === undefined) {
      return `write the line \`Issue: ${value}\` as a reference to an issue, such as \`Issue: 123\`, \`Issue: <repo>.123\` or \`Issue: <owner>/<repo>#123\``;
    }

    const subject = `${issue.repository}#${issue.number}`;

    try {
      const { findings: found } = await checkIssue(
        {
          repository: issue.repository,
          client: await createGithubClient(),
          contractNames,
        },
        issue.number,
        role,
        {
          dispatch: true,
          checkouts,
        },
      );

      const findings = found.filter(isBlockingFinding);

      return findings.length === 0
        ? undefined
        : formatFindings(
            subject,
            role,
            findings.map(({ message }) => message),
          );
    } catch (error) {
      const reason = await explainReadFailure(
        error,
        issue.repository,
        repositories,
      );

      return `${subject} could not be checked for a ${role}: ${reason}`;
    }
  };
}

async function checkBriefedDraft(
  config: LoadedConfig,
  role: IssueAudience,
  value: string,
): Promise<string | undefined> {
  const findings = await checkDraftFile(
    await loadPlanningHost(config),
    value,
    role,
  );

  return findings.length === 0
    ? undefined
    : formatFindings(
        `\`${value}\``,
        role,
        findings.map(({ message }) => message),
      );
}

/**
 * Denies a brief naming no thoroughness level, then checks each issue and local
 * draft a worker or debugger brief names on its opening lines, and denies one
 * naming either elsewhere.
 */
export async function checkAgentDispatch(
  config: LoadedConfig,
  role: string,
  brief: string,
  root: Directory,
): Promise<string | undefined> {
  if (findBriefLevel(brief) === undefined) {
    return `add a \`Thoroughness: <level>\` line to the brief, after its other \`<Name>:\` lines, naming one of: ${thoroughnessLevels.join(", ")}`;
  }

  if (role !== "worker" && role !== "debugger") {
    return;
  }

  const named = Array.from(brief.matchAll(workLinePattern), ([, kind]) => kind);

  const [first] = named;

  if (first === undefined) {
    return;
  }

  if (!/^(?:Issue|Draft):/.test(brief)) {
    return `move the \`${first}:\` line to the first line of the brief`;
  }

  const issues = readBriefLines(brief, "Issue");

  const drafts = readBriefLines(brief, "Draft");

  const misplaced = named[issues.length + drafts.length];

  if (misplaced !== undefined) {
    return `move each \`${misplaced}:\` line among the opening \`<Name>:\` lines of the brief, which alone are checked, or reword it when it names no work of the agent`;
  }

  const checkBriefedIssue = issues.length === 0
    ? undefined
    : await createIssueChecker(config, role, root);

  const reasons = await Promise.all([
    ...issues.map((value) => {
      return checkBriefedIssue?.(value);
    }),
    ...drafts.map((value) => checkBriefedDraft(config, role, value)),
  ]);

  const denials = reasons.filter((reason) => reason !== undefined);

  return denials.length === 0 ? undefined : denials.join("\n\n");
}
