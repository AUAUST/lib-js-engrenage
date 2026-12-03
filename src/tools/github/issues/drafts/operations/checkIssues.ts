import { isString } from "@auaust/toolkit";

import {
  createGithubClient,
  resolveCurrentRepository,
} from "#tools/github/issues/api/index";
import {
  checkIssue,
  formatIssueCheck,
  isBlockingFinding,
  resolveIssueCheckouts,
  type IssueAudience,
  type IssueCheckout,
  type IssueLocation,
  type LinkedCheckout,
} from "#tools/github/issues/contract/index";
import { readDraft } from "#tools/github/issues/drafts/operations/readDraft";
import { readLocalDrafts } from "#tools/github/issues/drafts/operations/readLocalDrafts";
import { resolveDraftsContext } from "#tools/github/issues/drafts/operations/resolveDraftsContext";
import { checkDrafts } from "#tools/github/issues/drafts/utils/checkDrafts";
import { resolveStemArguments } from "#tools/github/issues/drafts/utils/resolveStemArguments";
import {
  locateDraft,
  parseStem,
  resolveStem,
} from "#tools/github/issues/reads/index";
import type { LoadedConfig } from "#project/config/index";
import type { Draft } from "#tools/github/issues/drafts/types/Draft";
import type { DraftsContext } from "#tools/github/issues/drafts/types/DraftsContext";
import type { IssuesCheck } from "#tools/github/issues/drafts/types/IssuesCheck";

async function checkPublished(
  config: LoadedConfig,
  locations: readonly IssueLocation[],
  audience: IssueAudience,
  checkouts: readonly IssueCheckout[],
) {
  const { contract: contractNames } = await config.resolve("github");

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
    return `${stem}: ${error instanceof Error ? error.message : String(error)}`;
  }
}

export async function checkIssues(
  config: LoadedConfig,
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
  const { root } = config.context;

  const { repositories } = await config.resolve("github");

  const [repository, registry, checkouts] = await Promise.all([
    resolveCurrentRepository(root),
    repositories(),
    resolveIssueCheckouts(
      {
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
    const draft = await readDraft(config.context.filesystem, locateDraft(stem));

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
      resolveDraftsContext(config),
      readLocalDrafts(config.context.filesystem),
    ]);

    const checked = checkDrafts(drafts, context, {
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
    const check = await checkPublished(config, published, audience, checkouts);

    lines.push(...check.lines);

    passed &&= check.passed;
  }

  return { lines, passed };
}
