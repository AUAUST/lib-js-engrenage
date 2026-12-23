import { isString } from "@auaust/toolkit";

import { parseStem } from "#foundation/references";
import { describeThrown } from "#foundation/thrown";
import {
  createGithubClient,
  resolveCurrentRepository,
} from "#metalbrain/planning/issues/api";
import {
  checkIssue,
  formatIssueCheck,
  isBlockingFinding,
  resolveIssueCheckouts,
  type IssueAudience,
  type IssueCheckout,
  type IssueLocation,
  type LinkedCheckout,
} from "#metalbrain/planning/issues/contract";
import { checkCitedDrafts } from "#metalbrain/planning/issues/drafts/operations/checkCitedDrafts.ts";
import { readDraft } from "#metalbrain/planning/issues/drafts/operations/readDraft.ts";
import { readLocalDrafts } from "#metalbrain/planning/issues/drafts/operations/readLocalDrafts.ts";
import { resolveDraftsContext } from "#metalbrain/planning/issues/drafts/operations/resolveDraftsContext.ts";
import { resolveStemArguments } from "#metalbrain/planning/issues/drafts/utils/resolveStemArguments.ts";
import { locateDraft, resolveStem } from "#metalbrain/planning/issues/reads";
import type {
  Draft,
  DraftsContext,
  IssuesCheck,
} from "#metalbrain/planning/issues/drafts/types";
import type { PlanningHost } from "#metalbrain/planning/issues/host";
import type { CitationPolicy } from "#metalbrain/records";

async function checkPublished(
  host: PlanningHost,
  locations: readonly IssueLocation[],
  audience: IssueAudience,
  checkouts: readonly IssueCheckout[],
) {
  const { contract: contractNames } = host.options;

  const client = await createGithubClient();

  const lines: string[] = [];

  let passed = true;

  for (const { repository, number } of locations) {
    const check = await checkIssue(
      {
        repository,
        client,
        contractNames,
      },
      number,
      audience,
      {
        checkouts,
      },
    );

    lines.push(...formatIssueCheck(number, check));

    passed &&= !check.findings.some(isBlockingFinding);
  }

  return { lines, passed };
}

function locatePublished(
  stem: string,
  context: Pick<DraftsContext, "repository" | "registry">,
) {
  const parsed = parseStem(stem);

  if (parsed?.kind !== "issue") {
    return `${stem}: no draft at ${locateDraft(stem)}`;
  }

  try {
    return {
      repository: resolveStem(parsed, context).repository,
      number: parsed.number,
    };
  } catch (error) {
    return `${stem}: ${describeThrown(error)}`;
  }
}

export async function checkIssues(
  host: PlanningHost,
  citations: CitationPolicy,
  references: readonly string[],
  audience: IssueAudience,
  {
    checkout = [],
    linked,
  }: {
    checkout?: readonly string[];
    linked?: Readonly<Record<string, LinkedCheckout>>;
  } = {},
): Promise<IssuesCheck> {
  const { git, options, workspace } = host;

  const { root } = workspace;

  const { repositories } = options;

  const [repository, registry, checkouts] = await Promise.all([
    resolveCurrentRepository(git, root),
    repositories(),
    resolveIssueCheckouts(
      {
        git,
        root,
        repositories,
        linked,
      },
      checkout,
    ),
  ]);

  const resolved = resolveStemArguments(references, {
    repository,
    registry,
  });

  const drafts = new Map<string, Draft>();
  const published: IssueLocation[] = [];
  const lines = [...resolved.lines];

  for (const stem of resolved.stems) {
    const draft = await readDraft(workspace.filesystem, locateDraft(stem));

    const location = draft === undefined
      ? locatePublished(stem, { repository, registry })
      : undefined;

    if (draft !== undefined) {
      drafts.set(stem, draft);
    } else if (isString(location)) {
      lines.push(location);
    } else if (location !== undefined) {
      published.push(location);
    }
  }

  let passed = lines.length === 0;

  if (drafts.size > 0) {
    const [context, known] = await Promise.all([
      resolveDraftsContext(host),
      readLocalDrafts(workspace.filesystem),
    ]);

    const checked = await checkCitedDrafts(drafts, citations, context, {
      known,
      complete: true,
      audience,
    });

    for (const [stem, found] of checked) {
      const blocking = found.filter(isBlockingFinding);

      lines.push(
        ...(blocking.length === 0
          ? [`${stem}: ready`]
          : blocking.map(({ message }) => `${stem}: ${message}`)),
        ...found
          .filter((finding) => !isBlockingFinding(finding))
          .map(({ message, severity = "warning" }) => {
            return `${stem}: ${severity}: ${message}`;
          }),
      );

      passed &&= blocking.length === 0;
    }
  }

  if (published.length > 0) {
    const check = await checkPublished(host, published, audience, checkouts);

    lines.push(...check.lines);

    passed &&= check.passed;
  }

  return { lines, passed };
}
