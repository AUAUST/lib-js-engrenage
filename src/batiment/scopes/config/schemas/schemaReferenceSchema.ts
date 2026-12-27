import { optional, string } from "valibot";

import {
  renderOptionPath,
  type Declaration,
  type Resolution,
} from "@auaust/nexus/options";
import { freeze } from "@auaust/toolkit/object";

import { validate } from "#foundation/options";

const schemaReference = optional(string());

function resolveSchemaReference(
  input: unknown,
  { path }: Resolution<unknown>,
): string | undefined {
  return validate(schemaReference, input, renderOptionPath(path));
}

export const schemaReferenceSchema: Declaration<
  string | undefined,
  string | undefined,
  unknown
> = freeze({
  schema: schemaReference,
  merge: { kind: "replace" } as const,
  resolve: resolveSchemaReference,
});
