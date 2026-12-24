import {
  array,
  boolean,
  looseObject,
  optional,
  record,
  string,
  type InferOutput,
} from "valibot";

import { readJsonValue } from "#foundation/json";
import { validate } from "#foundation/options";
import type { File } from "#types";

const hooksSchema = optional(
  record(
    string(),
    array(
      looseObject({
        matcher: optional(string()),
        hooks: optional(
          array(
            looseObject({
              command: optional(string()),
              if: optional(string()),
              onFailure: optional(string()),
              async: optional(boolean()),
            }),
          ),
        ),
      }),
    ),
  ),
);

/**
 * The hook groups of a settings file's `content`, by event; `path` names the
 * file in syntax errors.
 *
 * @throws {Error} The content is no JSON, or its hooks lack the expected shape.
 */
export function readHookGroups(
  content: string,
  file: File,
  path: File = file,
): NonNullable<InferOutput<typeof hooksSchema>> {
  return (
    validate(
      hooksSchema,
      readJsonValue(content, path, ["hooks"]),
      `${file} hooks`,
    ) ?? {}
  );
}
