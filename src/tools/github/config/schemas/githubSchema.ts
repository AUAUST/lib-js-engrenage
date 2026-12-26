import { integer, minValue, number, picklist, pipe } from "valibot";

import { declare, declareObject } from "#foundation/options";
import { declarePlanningOptions } from "#metalbrain/planning";
import { repositoriesSchema } from "#tools/github/config/schemas/repositoriesSchema.ts";
import {
  planningSheetCommand,
  workflowSetNames,
} from "#tools/github/constants";
import { resolveWorkflowSet } from "#tools/github/utils/resolveWorkflowSet.ts";
import type { ResolvedTraits } from "#project/presets";
import type { PackageName } from "#types";

const planningOptions = declarePlanningOptions({
  sheetCommand: planningSheetCommand,
  planningDefault: "whether `repository` in package.json names a GitHub repository",
});

export const githubSchema = declareObject(
  {
    workflows: declare(picklist(workflowSetNames), {
      description: [
        "Workflow set that sync keeps in `.github/workflows`; `false` disables it.",
        "A set only updates workflow files that already exist and needs its `package.json` scripts.",
      ],
      disable: {
        value: false,
      },
      optional: {
        explain: "the set whose trait is active (`library`: `published`) when its required packages (`@changesets/cli`) are dependencies",
        compute(context: {
          readonly traits: ResolvedTraits;
          hasDependency(name: PackageName): boolean;
        }) {
          return resolveWorkflowSet(context);
        },
      },
    }),
    testShards: declare(pipe(number(), integer(), minValue(1)), {
      description: [
        "Parallel CI jobs the workflows split the tests into.",
        "At 1, the check job's `ci:check` runs them; above 1, a test job runs `ci:test` with Vitest's `--shard` option, and `ci:check` runs without the `vitest` step.",
      ],
      optional: { value: 1 },
    }),
    repositories: declare(repositoriesSchema, {
      merge: {
        kind: "tree",
      },
      description: [
        "Repositories reached by short name, each as `{ repository, visibility }`: `owner/repo` or a GitHub URL, and `private` or `public`; `false` drops one.",
        "Adds to or replaces the current package and its installed same-scope dependencies, each registered under its unscoped name.",
        "Metalbrain learns only those stated here, the current one's visibility included.",
        "Every `--repo` option accepts a short name.",
      ],
      optional: {
        value: {},
      },
    }),
    labels: planningOptions.labels,
    owners: planningOptions.owners,
    planning: planningOptions.planning,
    contract: planningOptions.contract,
  },
  {
    optional: true,
  },
);
