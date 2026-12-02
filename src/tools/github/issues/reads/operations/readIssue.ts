import { stat, utimes } from "node:fs/promises";

import {
  array,
  number,
  object,
  optional,
  picklist,
  record,
  safeParse,
  string,
  union,
} from "valibot";
import { parse, stringify } from "yaml";

import {
  isMissingError,
  readTextFile,
  relativeWithin,
  resolveWithin,
  writeFileAtomically,
} from "#foundation/filesystem/index";
import { splitFrontmatter } from "#foundation/markdown/index";
import {
  createGithubClient,
  resolveCurrentRepository,
} from "#tools/github/issues/api/index";
import {
  issueCache,
  issueCacheLifetime,
} from "#tools/github/issues/reads/constants";
import { refreshIssue } from "#tools/github/issues/reads/operations/refreshIssue";
import { locateDraft } from "#tools/github/issues/reads/utils/locateDraft";
import { parseStem } from "#tools/github/issues/reads/utils/parseStem";
import { resolveStem } from "#tools/github/issues/reads/utils/resolveStem";
import type { LoadedConfig } from "#project/config/index";
import type { IssueCopy } from "#tools/github/issues/reads/types/IssueCopy";
import type { IssueRead } from "#tools/github/issues/reads/types/IssueRead";
import type { File } from "#types/File";

const stateSchema = picklist(["open", "closed"]);

const locationSchema = object({ repository: string(), number: number() });

const relationSchema = object({
  ...locationSchema.entries,
  state: stateSchema,
  title: string(),
});

const issueSchema = object({
  ...locationSchema.entries,
  title: string(),
  state: stateSchema,
  stateReason: optional(string()),
  type: optional(string()),
  labels: array(string()),
  fields: record(string(), union([string(), number(), array(string())])),
  parent: optional(locationSchema),
  subIssues: array(relationSchema),
  blockedBy: array(relationSchema),
  comments: array(
    object({
      author: string(),
      created: string(),
      body: string(),
    }),
  ),
  etags: object({
    issue: optional(string()),
    subIssues: optional(string()),
    blockedBy: optional(string()),
    comments: optional(string()),
  }),
});

function renderCopy({ issue, body }: IssueCopy): string {
  return `---\n${stringify(issue)}---\n${body}`;
}

/**
 * The cached copy at `path` with its last refresh time; `undefined` when it is
 * missing or no longer parses, so the next read fetches it afresh.
 */
async function readCopy(
  path: File,
): Promise<(IssueCopy & { readonly refreshed: number }) | undefined> {
  const [content, refreshed] = await Promise.all([
    readTextFile(path),
    stat(path).then(
      ({ mtimeMs }) => mtimeMs,
      (error: unknown) => {
        if (isMissingError(error)) {
          return;
        }

        throw error;
      },
    ),
  ]);

  if (content === undefined || refreshed === undefined) {
    return;
  }

  const split = splitFrontmatter(content);

  if (split.kind !== "closed") {
    return;
  }

  let manifest: unknown;

  try {
    manifest = parse(split.yaml);
  } catch {
    return;
  }

  const result = safeParse(issueSchema, manifest);

  return result.success
    ? {
        issue: result.output,
        body: split.body,
        refreshed,
      }
    : undefined;
}

/**
 * Reads the issue `reference` names, as `claim` takes it, from its cached copy,
 * fetching or refreshing the copy once it is older than the cache lifetime.
 */
export async function readIssue(
  config: LoadedConfig,
  reference: string,
): Promise<IssueRead> {
  const { root, filesystem } = config.context;

  const parsed = parseStem(reference);

  if (parsed?.kind !== "issue") {
    throw new Error(
      `${reference}: read takes published issues, such as 123 or <repo>.123`,
    );
  }

  const [{ repositories }, cache, current] = await Promise.all([
    config.resolve("github"),
    config.resolve("cache"),
    resolveCurrentRepository(root),
  ]);

  const { repository, stem } = resolveStem(parsed, {
    repository: current,
    registry: await repositories(),
  });

  const path = resolveWithin(
    cache.for(issueCache),
    repository,
    `${parsed.number}.md`,
  );

  const cached = await readCopy(path);

  const copy = (
    cached !== undefined && Date.now() - cached.refreshed < issueCacheLifetime
  )
    ? cached
    : await refreshCopy(path, repository, parsed.number, cached);

  const draft = locateDraft(stem);

  return {
    file: relativeWithin(root, path),
    issue: copy.issue,
    body: copy.body,
    bodyLine: renderCopy({ ...copy, body: "" }).split("\n").length,
    draft: (await filesystem.exists(draft)) ? draft : undefined,
  };
}

async function refreshCopy(
  path: File,
  repository: string,
  number: number,
  cached: IssueCopy | undefined,
): Promise<IssueCopy> {
  const refreshed = await refreshIssue(
    { repository, client: await createGithubClient() },
    number,
    cached,
  );

  if (refreshed === undefined && cached !== undefined) {
    const now = new Date();

    await utimes(path, now, now);

    return cached;
  }

  if (refreshed === undefined) {
    throw new Error(`${repository}#${number}: GitHub sent no issue`);
  }

  await writeFileAtomically(path, renderCopy(refreshed));

  return refreshed;
}
