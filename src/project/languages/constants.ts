import {
  check,
  looseObject,
  optional,
  picklist,
  pipe,
  string,
  tuple,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze, keys } from "@auaust/toolkit/object";

import { markdownComment } from "#foundation/markdown/constants";
import type { LanguageExtension } from "#batiment/languages";
import type {
  CommentSyntaxEntry,
  ToolchainNeed,
} from "#project/languages/ports";

// @debt typed as StandardSchemaV1 to pass auaust/readonly-constants, erasing the validator's output type
/**
 * Shape of each entry contributed to the `languages.comments` slot.
 */
export const commentSyntaxEntry: StandardSchemaV1 = pipe(
  looseObject({
    name: string(),
    lineComment: optional(string()),
    blockComment: optional(tuple([string(), string()])),
    padding: optional(string()),
  }),
  check(({ lineComment, blockComment }) => {
    return lineComment != null || blockComment != null;
  }, "declares neither a line comment nor a block comment"),
);

/**
 * The name of the Python language, which its tools serve.
 */
export const pythonLanguage = "python";

/**
 * What each need a toolchain entry serves reads as in a project map.
 */
export const toolchainNeeds = freeze({
  run: "running the project",
  format: "formatting",
  lint: "linting",
  typecheck: "type checking",
  test: "testing",
} as const) satisfies Readonly<Record<ToolchainNeed, string>>;

// @debt typed as StandardSchemaV1 to pass auaust/readonly-constants, erasing the validator's output type
/**
 * Shape of each entry contributed to the `languages.toolchains` slot.
 */
export const toolchainEntry: StandardSchemaV1 = looseObject({
  tool: string(),
  language: string(),
  command: string(),
  need: picklist(keys(toolchainNeeds)),
});

/**
 * The generic languages no tool registers, identity only.
 */
export const builtinLanguageExtension = freeze({
  name: "project/languages",
  contributes: freeze({
    languages: freeze([
      freeze({
        name: "css",
        extensions: freeze([".css"] as const),
      } as const),
      freeze({
        name: "markdown",
        extensions: freeze([".md"] as const),
      } as const),
      freeze({
        name: "yaml",
        extensions: freeze([".yml", ".yaml"] as const),
      } as const),
      freeze({
        name: pythonLanguage,
        extensions: freeze([".py", ".pyi"] as const),
      } as const),
      freeze({
        name: "liquid",
        extensions: freeze([".liquid"] as const),
      } as const),
    ] as const),
  }),
} as const) satisfies LanguageExtension;

/**
 * The comment syntax of each generic language no tool registers.
 */
export const builtinCommentSyntaxes = freeze([
  freeze({
    name: "css",
    blockComment: freeze(["/*", "*/"] as const),
  } as const),
  freeze({
    name: "markdown",
    blockComment: markdownComment,
  } as const),
  freeze({
    name: "yaml",
    lineComment: "#",
  } as const),
  freeze({
    name: pythonLanguage,
    lineComment: "#",
  } as const),
  freeze({
    name: "liquid",
    blockComment: freeze(["{% comment %}", "{% endcomment %}"] as const),
  } as const),
] as const) satisfies readonly CommentSyntaxEntry[];
