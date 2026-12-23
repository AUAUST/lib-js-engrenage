import {
  literal,
  pipe,
  rawCheck,
  rawTransform,
  record,
  regex,
  string,
  union,
} from "valibot";

import { entries } from "@auaust/toolkit/object";

import { isSlug, parseRepository } from "#foundation/references";

const repositorySchema = pipe(
  string(),
  rawTransform(({ dataset, addIssue, NEVER }): string => {
    const repository = parseRepository(dataset.value);

    if (repository === undefined) {
      addIssue({
        message: "Expected a GitHub repository as `owner/repo` or its URL",
      });

      return NEVER;
    }

    return repository;
  }),
);

export const repositoriesSchema = pipe(
  record(
    pipe(string(), regex(/^[^/]+$/u)),
    union([repositorySchema, literal(false)]),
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
