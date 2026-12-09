import { check, looseObject, optional, pipe, string, tuple } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze } from "@auaust/toolkit/object";

import { markdownComment } from "#foundation/markdown/constants";
import type { LanguageExtension } from "#batiment/languages";
import type { CommentSyntaxEntry } from "#project/languages/ports";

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
        name: "python",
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
    name: "python",
    lineComment: "#",
  } as const),
  freeze({
    name: "liquid",
    blockComment: freeze(["{% comment %}", "{% endcomment %}"] as const),
  } as const),
] as const) satisfies readonly CommentSyntaxEntry[];
