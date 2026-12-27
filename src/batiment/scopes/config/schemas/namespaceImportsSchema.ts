import { array, minLength, pipe, record, string, union } from "valibot";

import { closedObjectSchema } from "@auaust/nexus/options";

import { namespaceKindFields } from "#batiment/scopes/constants";

const relationSchema = namespaceKindFields.imports.wrapped.value;

export const namespaceImportsSchema = record(
  string(),
  union([
    relationSchema,
    closedObjectSchema({
      relation: relationSchema,
      dirs: pipe(array(string()), minLength(1)),
    }),
  ]),
);
