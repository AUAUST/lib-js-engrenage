import { readdir, rm, stat, utimes } from "node:fs/promises";
import { join } from "node:path";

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
  type GenericSchema,
  type InferOutput,
} from "valibot";
import { parse, stringify } from "yaml";

import { isNotUndefined } from "@auaust/toolkit";

import {
  isMissingError,
  readTextFile,
  relativeWithin,
  resolveWithin,
  writeFileAtomically,
} from "#foundation/filesystem/index";
import { splitFrontmatter } from "#foundation/markdown/index";
import { issueCacheLifetime } from "#tools/github/issues/reads/constants";
import { refreshIssue } from "#tools/github/issues/reads/operations/refreshIssue";
import { findIssueStem } from "#tools/github/issues/reads/utils/findIssueStem";
import { locateDraft } from "#tools/github/issues/reads/utils/locateDraft";
import type { IssueLocation } from "#tools/github/issues/contract/index";
import type { CachedComment } from "#tools/github/issues/reads/types/CachedComment";
import type { IssueCopy } from "#tools/github/issues/reads/types/IssueCopy";
import type { IssueRead } from "#tools/github/issues/reads/types/IssueRead";
import type { IssueReadContext } from "#tools/github/issues/reads/types/IssueReadContext";
import type { Directory } from "#types/Directory";
import type { File } from "#types/File";

const stateSchema = picklist(["open", "closed"]);

const locationSchema = object({ repository: string(), number: number() });

const relationSchema = object({
  ...locationSchema.entries,
  state: stateSchema,
  title: string(),
});

// @debt `CachedIssue`, `CachedRelation` and `CachedComment` restate these schemas by hand instead of inferring from them; no role holds schemas of cache files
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
  comments: array(number()),
  etags: object({
    issue: optional(string()),
    subIssues: optional(string()),
    blockedBy: optional(string()),
    comments: optional(string()),
  }),
});

const commentSchema = object({ author: string(), created: string() });

const commentFilePattern = /^(?<id>\d+)\.md$/u;

/**
 * Where the issue's copy and its comment files sit in the cache.
 */
interface CopyPaths {
  readonly copy: File;
  readonly comments: Directory;
}

function locateComment(paths: CopyPaths, id: number): File {
  return join(paths.comments, `${id}.md`);
}

function renderMarkdown(manifest: object, body: string): string {
  return `---\n${stringify(manifest)}---\n${body}`;
}

function renderCopy({ issue, body, comments }: IssueCopy): string {
  return renderMarkdown(
    { ...issue, comments: comments.map(({ id }) => id) },
    body,
  );
}

function renderComment({ author, created, body }: CachedComment): string {
  return renderMarkdown({ author, created }, body);
}

/**
 * The frontmatter `schema` validates and the body after it; `undefined` when the
 * file is missing or no longer parses.
 */
async function readMarkdown<Schema extends GenericSchema>(
  path: File,
  schema: Schema,
): Promise<
  { readonly manifest: InferOutput<Schema>; readonly body: string } | undefined
> {
  const content = await readTextFile(path);

  if (content === undefined) {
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

  const result = safeParse(schema, manifest);

  return result.success
    ? { manifest: result.output, body: split.body }
    : undefined;
}

async function readRefreshTime(path: File): Promise<number | undefined> {
  try {
    const { mtimeMs } = await stat(path);

    return mtimeMs;
  } catch (error) {
    if (isMissingError(error)) {
      return;
    }

    throw error;
  }
}

/**
 * The cached copy with its comments and last refresh time; `undefined` when
 * it or one of its comment files is missing or no longer parses, so the next
 * read fetches it afresh.
 */
async function readCopy(
  paths: CopyPaths,
): Promise<(IssueCopy & { readonly refreshed: number }) | undefined> {
  const [copy, refreshed] = await Promise.all([
    readMarkdown(paths.copy, issueSchema),
    readRefreshTime(paths.copy),
  ]);

  if (copy === undefined || refreshed === undefined) {
    return;
  }

  const { comments: ids, ...issue } = copy.manifest;

  const comments = await Promise.all(
    ids.map(async (id) => {
      const comment = await readMarkdown(
        locateComment(paths, id),
        commentSchema,
      );

      return comment === undefined
        ? undefined
        : {
            id,
            ...comment.manifest,
            body: comment.body,
          };
    }),
  );

  if (!comments.every(isNotUndefined)) {
    return;
  }

  return {
    issue,
    body: copy.body,
    comments,
    refreshed,
  };
}

/**
 * Writes each comment `cached` lacks or holds otherwise, then the copy, then
 * removes the comment files the copy no longer lists, so a reader of either copy
 * finds every comment file it lists until a newer copy replaces it.
 */
async function writeCopy(
  paths: CopyPaths,
  copy: IssueCopy,
  cached: IssueCopy | undefined,
): Promise<void> {
  const held = new Map(
    cached?.comments.map((comment) => {
      return [comment.id, renderComment(comment)];
    }),
  );

  await Promise.all(
    copy.comments.map(async (comment) => {
      const content = renderComment(comment);

      if (held.get(comment.id) !== content) {
        await writeFileAtomically(locateComment(paths, comment.id), content);
      }
    }),
  );

  await writeFileAtomically(paths.copy, renderCopy(copy));

  const kept = new Set(copy.comments.map(({ id }) => id));

  const names = await readdir(paths.comments).catch((error: unknown) => {
    if (isMissingError(error)) {
      return [];
    }

    throw error;
  });

  await Promise.all(
    names.map(async (name) => {
      const id = commentFilePattern.exec(name)?.groups?.["id"];

      if (id !== undefined && !kept.has(Number(id))) {
        await rm(join(paths.comments, name), { force: true });
      }
    }),
  );
}

/**
 * Reads the issue at `location` from its cached copy, fetching or refreshing the
 * copy once it is older than the cache lifetime.
 */
export async function readCachedIssue(
  context: IssueReadContext,
  location: IssueLocation,
): Promise<IssueRead> {
  const { root, filesystem } = context;

  const directory = resolveWithin(context.cache, location.repository);

  const paths = {
    copy: join(directory, `${location.number}.md`),
    comments: join(directory, String(location.number), "comments"),
  };

  const cached = await readCopy(paths);

  const copy = (
    cached !== undefined && Date.now() - cached.refreshed < issueCacheLifetime
  )
    ? cached
    : await refreshCopy(context, paths, location, cached);

  const stem = findIssueStem(location, context);

  const draft = stem === undefined ? undefined : locateDraft(stem);

  return {
    file: relativeWithin(root, paths.copy),
    issue: copy.issue,
    body: copy.body,
    bodyLine: renderCopy({ ...copy, body: "" }).split("\n").length,
    comments: copy.comments.map((comment) => {
      return {
        ...comment,
        file: relativeWithin(root, locateComment(paths, comment.id)),
      };
    }),
    draft: draft !== undefined && (await filesystem.exists(draft))
      ? draft
      : undefined,
  };
}

async function refreshCopy(
  context: IssueReadContext,
  paths: CopyPaths,
  { repository, number }: IssueLocation,
  cached: IssueCopy | undefined,
): Promise<IssueCopy> {
  const refreshed = await refreshIssue(
    { repository, client: await context.client() },
    number,
    cached,
  );

  if (refreshed === undefined && cached !== undefined) {
    const now = new Date();

    await utimes(paths.copy, now, now);

    return cached;
  }

  if (refreshed === undefined) {
    throw new Error(`${repository}#${number}: GitHub sent no issue`);
  }

  await writeCopy(paths, refreshed, cached);

  return refreshed;
}
