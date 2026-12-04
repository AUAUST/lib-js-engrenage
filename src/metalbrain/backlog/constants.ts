import { freeze } from "@auaust/toolkit/object";

import {
  facts,
  recordFileExtension,
  recordIndexName,
} from "#metalbrain/records/constants.ts";
import type { GroupedRecordKind } from "#metalbrain/records/index.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";
import type { Globs } from "#types/Globs.ts";

/**
 * Directory holding a group file per backlog category and their index.
 */
export const backlogDirectory = ".ai/backlog" satisfies Directory;

/**
 * Record kind of backlog entries, grouped by category.
 */
export const backlog = freeze({
  name: "backlog",
  namespace: "BL",
  location: freeze({ directory: backlogDirectory }),
  fields: freeze({
    title: freeze({
      type: "text",
      description: "the claim: the problem or need, stated exactly",
    }),
    sites: freeze({
      type: "sites",
      description: "sites: `<path>`, `<path>:<line>` or `<path>:<start>-<end>` from the project root, `<owner>/<repo>#<n>` issues or `<owner>/<repo>` repositories",
    }),
    why: freeze({ type: "detail", description: "context" }),
    want: freeze({ type: "detail", description: "expected outcome" }),
    done: freeze({
      type: "detail",
      description: "completion or obsolescence condition",
    }),
    facts,
  }),
  detailLimit: 3,
  wordCap: "backlogEntry",
  title: "title",
  search: freeze({
    weights: freeze({
      id: 4,
      title: 3,
      category: 3,
      want: 1.5,
      why: 1,
      done: 1,
      sites: 1,
      facts: 1,
    }),
    group: "category",
  }),
  taps: true,
} as const) satisfies GroupedRecordKind;

/**
 * Generated index of the backlog's categories and entries.
 */
export const backlogRecordIndex = `${backlogDirectory}/${recordIndexName}${recordFileExtension}` satisfies File;

/**
 * Index of the Markdown backlog that predates its YAML category files,
 * read to migrate them.
 */
export const legacyBacklogIndex = `${backlogDirectory}/index.md` satisfies File;

/**
 * Extension of the Markdown category files predating the YAML ones.
 */
export const legacyBacklogExtension = ".md";

/**
 * Files outside the records whose entry IDs the record migrations rewrite.
 */
export const backlogReferenceFiles = freeze([
  ".ai/**/*.md",
] as const) satisfies Globs;

/**
 * Notes file of ideas, bugs and follow-ups that curation turns into
 * backlog entries.
 */
export const scratchpadFile = ".ai/scratchpad.md" satisfies File;

/**
 * Line written into a new scratchpad, telling what it is for.
 */
export const scratchpadPlaceholder = "Write ideas, bugs and follow-ups here, one per line; curation turns them into backlog entries and issues.";
