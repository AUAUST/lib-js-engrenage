import {
  literal,
  picklist,
  pipe,
  rawCheck,
  record,
  regex,
  strictObject,
  string,
  transform,
  union,
} from "valibot";

import { entries } from "@auaust/toolkit/object";

import { isSlug } from "#foundation/references";
import { repositorySchema } from "#metalbrain/planning/options/config/schemas/repositorySchema.ts";

export const repositoriesSchema = pipe(
  record(
    pipe(string(), regex(/^[^/]+$/u)),
    union([
      pipe(
        strictObject({
          repository: repositorySchema,
          visibility: picklist(["private", "public"]),
        }),
        transform(({ repository }) => repository),
      ),
      literal(false),
    ]),
  ),
  rawCheck(({ dataset, addIssue }) => {
    if (!dataset.typed) {
      return;
    }

    for (const [short, repository] of entries(dataset.value)) {
      if (repository !== false && !isSlug(short)) {
        addIssue({
          message: `Short name \`${short}\` cannot be read in a reference such as \`<short>.12\`: use lowercase letters and digits separated by single hyphens`,
        });
      }
    }
  }),
);
