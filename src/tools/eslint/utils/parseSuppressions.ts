import { looseObject, number, record, string } from "valibot";

import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import type { File } from "#types";

const suppressionsSchema = record(
  string(),
  record(string(), looseObject({ count: number() })),
);

/**
 * The suppression counts the `content` of the suppressions file `file` holds, by
 * source file and rule; none without content.
 *
 * @throws {Error} `content` holds anything but suppressions.
 */
export function parseSuppressions(content: string | undefined, file: File) {
  return content === undefined
    ? {}
    : validate(suppressionsSchema, parseJson(content, file), file);
}
