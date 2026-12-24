import { pipe, rawTransform, string } from "valibot";

import { parseRepository } from "#foundation/references";

export const repositorySchema = pipe(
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
