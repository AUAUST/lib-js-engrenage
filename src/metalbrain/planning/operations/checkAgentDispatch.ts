import { describeThrown } from "#foundation/thrown";
import {
  createGithubClient,
  isMissingResource,
} from "#metalbrain/planning/issues/api";
import {
  checkIssue,
  isBlockingFinding,
  type IssueAudience,
} from "#metalbrain/planning/issues/contract";
import { checkDraftFile } from "#metalbrain/planning/issues/drafts";
import {
  checkBriefLevel,
  createIssueParser,
  readBriefLines,
} from "#metalbrain/runtimes";
import type { BriefHost } from "#metalbrain/planning/ports";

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

/**
 * The findings for the briefed role, none when a debugger's work beside other
 * work is ready for a worker.
 */
async function listRoleFindings(
  role: IssueAudience,
  takesWorkerIssues: boolean,
  list: (audience: IssueAudience) => Promise<readonly { message: string }[]>,
) {
  const findings = await list(role);

  if (findings.length === 0 || !takesWorkerIssues) {
    return findings;
  }

  const workerFindings = await list("worker");

  return workerFindings.length === 0 ? [] : findings;
}

async function createIssueChecker(
  host: BriefHost,
  role: IssueAudience,
  takesWorkerIssues: boolean,
) {
  const {
    options: { contract: contractNames, repositories },
  } = await host.loadPlanning();

  const checkouts = await host.loadCheckouts();

  // @debt short names resolve against the caller's registry, while the stop hook of an agent dispatched to another checkout reads that checkout's
  const parseIssue = createIssueParser(await host.loadReferences());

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
      const client = await createGithubClient();

      const listBlockingFindings = async (audience: IssueAudience) => {
        const { findings } = await checkIssue(
          {
            repository: issue.repository,
            client,
            contractNames,
          },
          issue.number,
          audience,
          {
            dispatch: true,
            checkouts,
          },
        );

        return findings.filter(isBlockingFinding);
      };

      const findings = await listRoleFindings(
        role,
        takesWorkerIssues,
        listBlockingFindings,
      );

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
  host: BriefHost,
  role: IssueAudience,
  takesWorkerIssues: boolean,
  value: string,
): Promise<string | undefined> {
  const planning = await host.loadPlanning();

  const findings = await listRoleFindings(
    role,
    takesWorkerIssues,
    (audience) => {
      return checkDraftFile(planning, value, audience);
    },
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
 * draft a worker or debugger brief names on its opening lines, a debugger's among
 * several passing when ready for a worker, and denies one naming either elsewhere.
 */
export async function checkAgentDispatch(
  host: BriefHost,
  role: string,
  brief: string,
): Promise<string | undefined> {
  const unleveled = checkBriefLevel(brief);

  if (unleveled !== undefined) {
    return unleveled;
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

  const works = named.length + readBriefLines(brief, "Backlog").length;

  const takesWorkerIssues = role === "debugger" && works > 1;

  const checkBriefedIssue = issues.length === 0
    ? undefined
    : await createIssueChecker(host, role, takesWorkerIssues);

  const reasons = await Promise.all([
    ...issues.map((value) => {
      return checkBriefedIssue?.(value);
    }),
    ...drafts.map((value) => {
      return checkBriefedDraft(host, role, takesWorkerIssues, value);
    }),
  ]);

  const denials = reasons.filter((reason) => reason !== undefined);

  return denials.length === 0 ? undefined : denials.join("\n\n");
}
