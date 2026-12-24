import {
  check,
  minLength,
  object,
  optional,
  pipe,
  record,
  regex,
  string,
  union,
} from "valibot";

import { keys } from "@auaust/toolkit/object";

function differBeyondCase(names: readonly string[]): boolean {
  return new Set(names.map((name) => name.toLowerCase())).size === names.length;
}

export const labelsSchema = pipe(
  record(
    pipe(string(), minLength(1)),
    union([
      string(),
      object({
        description: string(),
        color: optional(pipe(string(), regex(/^[\da-f]{6}$/iu))),
      }),
    ]),
  ),
  check((labels) => {
    return differBeyondCase(keys(labels));
  }, "Label names must differ beyond case, which GitHub ignores"),
);
