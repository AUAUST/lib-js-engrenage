import { function_, looseObject, string } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze } from "@auaust/toolkit/object";

import type { LanguageExtension } from "#batiment/languages";
import type { CommentSyntaxEntry } from "#project/languages";
import type { File, GlobGroup } from "#types";

/**
 * Default ignore group for dependencies, package archives and build caches
 * of JavaScript tooling.
 */
export const javascriptIgnores = freeze({
  title: "JavaScript",
  globs: freeze([
    "node_modules",
    ".pnp.*",
    ".pnpm-store",
    "*.tgz",
    "*.tsbuildinfo",
    "npm-debug.log*",
    "pnpm-debug.log*",
  ] as const),
} as const) satisfies GlobGroup;

/**
 * Default ignore group for the lockfiles of package managers other than pnpm.
 */
export const lockfileIgnores = freeze({
  title: "Package locks",
  globs: freeze([
    "package-lock.json",
    "yarn.lock",
    "bun.lock",
    "bun.lockb",
  ] as const),
} as const) satisfies GlobGroup;

/**
 * Default ignore group for the metadata files macOS and Windows leave
 * in directories.
 */
export const osIgnores = freeze({
  title: "Operating systems",
  globs: freeze([
    ".DS_Store",
    "._*",
    ".Spotlight-V100",
    ".Trashes",
    "Thumbs.db",
    "ehthumbs.db",
  ] as const),
} as const) satisfies GlobGroup;

/**
 * Default ignore group for environment files holding secrets, keeping
 * `.env.example` tracked.
 */
export const envIgnores = freeze({
  title: "Environment",
  globs: freeze([".env", ".env.*", "!.env.example"] as const),
} as const) satisfies GlobGroup;

/**
 * Default ignore group for log files and the root `logs` directory.
 */
export const logIgnores = freeze({
  title: "Logs",
  globs: freeze(["/logs", "*.log"] as const),
} as const) satisfies GlobGroup;

/**
 * Default ignore group for the workspace files of editors and IDEs.
 */
export const editorIgnores = freeze({
  title: "Editors",
  globs: freeze([
    ".idea",
    ".fleet",
    // @debt Agent worktrees are not editor files; an agents group, or the agents domain contributing its own ignores, would own this glob.
    ".claude/worktrees",
    ".nova",
    "*.sublime-workspace",
    "*.sw?",
    "*.suo",
    "*.ntvs*",
    "*.njsproj",
    "*.sln",
  ] as const),
} as const) satisfies GlobGroup;

/**
 * Groups every ignore file gets in its `@ignore defaults` block, in order.
 */
export const defaultIgnores: readonly GlobGroup[] = freeze([
  javascriptIgnores,
  lockfileIgnores,
  osIgnores,
  envIgnores,
  logIgnores,
  editorIgnores,
] as const) satisfies readonly GlobGroup[];

/**
 * The languages of the files Git reads: ignore files, which other tools' ignore
 * files share, and attribute files.
 */
export const gitLanguageExtension = freeze({
  name: "tools/git",
  contributes: freeze({
    languages: freeze([
      freeze({
        name: "ignore",
        extensions: freeze([".gitignore", ".prettierignore"] as const),
      } as const),
      freeze({
        name: "gitattributes",
        extensions: freeze([".gitattributes"] as const),
      } as const),
    ] as const),
  }),
} as const) satisfies LanguageExtension;

/**
 * The comment syntax of ignore files.
 */
export const ignoreComments = freeze({
  name: "ignore",
  lineComment: "#",
} as const) satisfies CommentSyntaxEntry;

/**
 * The comment syntax of attribute files.
 */
export const gitattributesComments = freeze({
  name: "gitattributes",
  lineComment: "#",
} as const) satisfies CommentSyntaxEntry;

/**
 * Content of a new ignore file: an empty block for the defaults, then one for
 * the project's own globs.
 */
export const ignoreBlocks = "# @ignore defaults\n\n# @ignore project\n\n# @end\n";

/**
 * Git attributes file sync fills from resource flags.
 */
export const gitattributesFile = ".gitattributes" satisfies File;

/**
 * Content of a new `.gitattributes`: the empty block sync fills.
 */
export const attributesBlock = "# @attributes\n\n# @end\n";

/**
 * Entry whose presence marks a directory as a repository root.
 */
export const gitDirectory = ".git";

/**
 * Longest commit subject, in characters, the message gate accepts, since GitHub
 * cuts a longer first line.
 */
export const commitSubjectLimit = 72;

/**
 * Matches a keyword relating a commit to an issue, in lowercase: GitHub's closing
 * ones as the group `closes`, `toward` and `towards` as the group `towards`.
 */
export const commitKeywordSource = "(?:(?<closes>close[sd]?|fix(?:e[sd])?|resolve[sd]?)|(?<towards>towards?))";

/**
 * Line past which git drops the rest of a commit message, as
 * `git commit --verbose` writes it.
 */
export const commitScissors = "# ------------------------ >8 ------------------------";

// @debt the git rule's type table (`data/metalbrain/rules/git.md`) restates this list by hand instead of being rendered from it
/**
 * Types a commit subject may open with, as `<type>: <summary>`.
 */
export const commitTypes = freeze([
  "feat",
  "fix",
  "imp",
  "cq",
  "docs",
  "brain",
  "css",
  "tests",
  "update",
  "content",
  "assets",
  "files",
  "snap",
  "config",
  "debug",
  "meta",
] as const);

/**
 * Commit type handing over unfinished work, which the commit gate lets fail its
 * checks off the main branch until a later commit completes it.
 */
export const handoverType = "snap" satisfies (typeof commitTypes)[number];

// @debt typed as StandardSchemaV1 to pass batiment/readonly-constants, erasing the validator's output type
/**
 * Shape of each entry contributed to the `ignore.files` slot: a named loader
 * of ignore presets.
 */
export const ignoreFileEntry: StandardSchemaV1 = looseObject({
  name: string(),
  load: function_(),
});
