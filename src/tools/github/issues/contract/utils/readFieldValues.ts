import { array, nullish, number, object, string, union } from "valibot";

import { record } from "@auaust/toolkit/object";

import { validate } from "#foundation/options/index.ts";

const namedSchema = object({ name: string() });

const fieldValuesSchema = array(
  object({
    issue_field_name: string(),
    value: nullish(union([string(), number()])),
    single_select_option: nullish(namedSchema),
    multi_select_options: nullish(array(namedSchema)),
  }),
);

/**
 * Each set field of GitHub's `issue_field_values` by name: a multi-select's
 * option names, a single-select's option name, otherwise its value.
 */
export function readFieldValues(
  raw: unknown,
  subject: string,
): Readonly<Record<string, string | number | readonly string[]>> {
  return record(
    validate(fieldValuesSchema, raw, subject).flatMap(
      ({
        issue_field_name,
        value,
        single_select_option,
        multi_select_options,
      }) => {
        const read = (
          multi_select_options?.map(({ name }) => name) ??
          single_select_option?.name ??
          value ??
          undefined
        );

        return read === undefined ? [] : [[issue_field_name, read] as const];
      },
    ),
  );
}
