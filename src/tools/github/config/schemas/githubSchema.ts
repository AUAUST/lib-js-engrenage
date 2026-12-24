import {
  check,
  integer,
  minLength,
  minValue,
  number,
  object,
  optional,
  picklist,
  pipe,
  record,
  regex,
  string,
  union,
} from "valibot";

import { keys } from "@auaust/toolkit/object";

import { declare, declareObject } from "#foundation/options";
import { declarePlanningOptions } from "#metalbrain/planning";
import {
  planningSheetCommand,
  workflowSetNames,
} from "#tools/github/constants";
import { resolveWorkflowSet } from "#tools/github/utils/resolveWorkflowSet.ts";
import type { ResolvedTraits } from "#project/presets";
import type { PackageName } from "#types";

function differBeyondCase(names: readonly string[]): boolean {
  return new Set(names.map((name) => name.toLowerCase())).size === names.length;
}

const planningOptions = declarePlanningOptions({
  sheetCommand: planningSheetCommand,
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
    repositories: planningOptions.repositories,
    labels: declare(
      pipe(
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
      ),
      {
        merge: {
          kind: "tree",
        },
        description: "Labels of the current repository, by name: a description, or `{ description, color }`. `metalbrain github labels sync` applies them.",
        optional: {
          value: {},
        },
      },
    ),
    owners: planningOptions.owners,
    planning: planningOptions.planning,
    contract: planningOptions.contract,
  },
  {
    optional: true,
  },
);
