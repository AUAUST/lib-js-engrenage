import {
  check,
  pipe,
  rawTransform,
  record,
  regex,
  string,
  unknown,
  type GenericSchema,
} from "valibot";

import { describeThrown } from "#foundation/thrown";
import {
  isDeclaration,
  isDefinition,
  isValidDeclaration,
  isValidDefinition,
  resolveGlobal,
  type ResolvedGlobal,
  type ResolvedGlobals,
} from "#project/config";
import { globalNamePattern } from "#project/config/constants";

const globalValueSchema: GenericSchema<unknown, ResolvedGlobal> = pipe(
  unknown(),
  check((input) => {
    return !isDefinition(input) || isValidDefinition(input);
  }, "Expected a valid top-level definition"),
  check((input) => {
    return !isDeclaration(input) || isValidDeclaration(input);
  }, "Expected a valid top-level declaration"),
  rawTransform(({ dataset, addIssue, NEVER }) => {
    try {
      return resolveGlobal(dataset.value);
    } catch (error) {
      addIssue({
        message: describeThrown(error),
      });

      return NEVER;
    }
  }),
);

export const globalsSchema: GenericSchema<
  Readonly<Record<string, unknown>>,
  ResolvedGlobals
> = record(
  pipe(
    string(),
    regex(
      globalNamePattern,
      "Expected an identifier or a dotted path such as import.meta.env.NAME",
    ),
  ),
  globalValueSchema,
);
