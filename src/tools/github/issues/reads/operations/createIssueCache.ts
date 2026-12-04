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
} from "#foundation/filesystem/index.ts";
import { splitFrontmatter } from "#foundation/markdown/index.ts";
import {
  isSameIssue,
  type IssueLocation,
} from "#tools/github/issues/contract/index.ts";
import { refreshIssue } from "#tools/github/issues/reads/operations/refreshIssue.ts";
import type { IssueCache } from "#tools/github/issues/reads/apis/IssueCache.ts";
import type { CachedComment } from "#tools/github/issues/reads/types/CachedComment.ts";
import type { IssueCopy } from "#tools/github/issues/reads/types/IssueCopy.ts";
import type { IssueReadContext } from "#tools/github/issues/reads/types/IssueReadContext.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

const stateSchema = picklist(["open", "closed"]);

const locationSchema = object({ repository: string(), number: number() });

const relationSchema = object({
  ...locationSchema.entries,
  state: stateSchema,
  title: string(),
});

const relationsSchema = object({
  subIssues: array(relationSchema),
  blockedBy: array(relationSchema),
});

// @debt `CachedIssue`, `CachedRelation` and `CachedComment` restate these schemas by hand instead of inferring from them; no role holds schemas of cache files
const issueSchema = object({
  ...locationSchema.entries,
  ...relationsSchema.entries,
  title: string(),
  state: stateSchema,
  stateReason: optional(string()),
  type: optional(string()),
  labels: array(string()),
  fields: record(string(), union([string(), number(), array(string())])),
  parent: optional(locationSchema),
  comments: array(number()),
  etags: object({
    issue: optional(string()),
    subIssues: optional(string()),
    blockedBy: optional(string()),
    comments: optional(string()),
  }),
});

const commentSchema = object({ author: string(), created: string() });

const copyFilePattern = /^\d+\.md$/u;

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
 * The names of the entries in `directory`; none when it is missing.
 */
async function listNames(directory: Directory): Promise<readonly string[]> {
  try {
    return await readdir(directory);
  } catch (error) {
    if (isMissingError(error)) {
      return [];
    }

    throw error;
  }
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

  const names = await listNames(paths.comments);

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
 * The cache of `context`, its copies keyed by repository and issue number.
 */
export function createIssueCache(context: IssueReadContext): IssueCache {
  function locatePaths(location: IssueLocation): CopyPaths {
    const directory = resolveWithin(context.cache, location.repository);

    return {
      copy: join(directory, `${location.number}.md`),
      comments: join(directory, String(location.number), "comments"),
    };
  }

  async function read(location: IssueLocation) {
    const paths = locatePaths(location);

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

  async function refresh(
    location: IssueLocation,
    stored: IssueCopy | undefined,
    { conditional }: { readonly conditional: boolean },
  ) {
    const { repository, number } = location;

    const paths = locatePaths(location);

    const refreshed = await refreshIssue(
      { repository, client: await context.client() },
      number,
      stored === undefined || conditional
        ? stored
        : {
            ...stored,
            issue: {
              ...stored.issue,
              etags: {},
            },
          },
    );

    if (refreshed === undefined && stored !== undefined) {
      const now = new Date();

      await utimes(paths.copy, now, now);

      return stored;
    }

    if (refreshed === undefined) {
      throw new Error(`${repository}#${number}: GitHub sent no issue`);
    }

    await writeCopy(paths, refreshed, stored);

    return refreshed;
  }

  function locate(location: IssueLocation, copy: IssueCopy) {
    const paths = locatePaths(location);

    return {
      file: relativeWithin(context.root, paths.copy),
      bodyLine: renderCopy({ ...copy, body: "" }).split("\n").length,
      comments: copy.comments.map((comment) => {
        return {
          ...comment,
          file: relativeWithin(context.root, locateComment(paths, comment.id)),
        };
      }),
    };
  }

  async function listCopies(): Promise<readonly File[]> {
    const owners = await listNames(context.cache);

    const repositories = await Promise.all(
      owners.map(async (owner) => {
        const names = await listNames(join(context.cache, owner));

        return names.map((name) => join(context.cache, owner, name));
      }),
    );

    const copies = await Promise.all(
      repositories.flat().map(async (directory) => {
        const names = await listNames(directory);

        return names
          .filter((name) => copyFilePattern.test(name))
          .map((name) => join(directory, name));
      }),
    );

    return copies.flat();
  }

  // @debt parses every cached copy on each write; an index of the relations copies hold would answer without reading them all
  async function findListing(locations: readonly IssueLocation[]) {
    const paths = await listCopies();

    const copies = await Promise.all(
      paths.map((path) => readMarkdown(path, issueSchema)),
    );

    return copies
      .filter(isNotUndefined)
      .map(({ manifest }) => manifest)
      .filter(({ subIssues, blockedBy }) => {
        return [...subIssues, ...blockedBy].some((relation) => {
          return locations.some((location) => isSameIssue(location, relation));
        });
      })
      .map(({ repository, number }) => {
        return { repository, number };
      });
  }

  return {
    read,
    refresh,
    locate,
    findListing,
  };
}
