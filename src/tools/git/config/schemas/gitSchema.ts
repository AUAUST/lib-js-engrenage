import { boolean } from "valibot";

import { declare, declareObject } from "@auaust/nexus/options";

import { gitignoreFile } from "#constants";
import {
  declareLocation,
  declareManagedList,
  globSchema,
} from "#foundation/options";

export const gitSchema = declareObject(
  {
    gitignore: declareLocation({
      description: "The `.gitignore` file that sync updates with the generated and built paths, and that ESLint reads to skip files.",
      optional: { value: gitignoreFile },
    }),
    local: declareObject(
      {
        gitignore: declare(boolean(), {
          optional: { value: true },
        }),
        files: declareManagedList(globSchema, {
          description: "Local files protected from additions and modifications in commits, using project-root-relative .gitignore syntax. Append adds globs; exclude removes exact matches; an array replaces the defaults; `false` protects none.",
          explain: "the .gitignore patterns when git.local.gitignore is true, followed by .ai/issues/, .ai/handoffs/ and .ai/reports/, deduplicated",
        }),
      },
      {
        optional: true,
      },
    ),
  },
  {
    optional: true,
  },
);
