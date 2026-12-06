import { expect, test } from "vitest";

import {
  createReporter,
  describeHelp,
  listUnconsideredCommands,
  program,
} from "#nexus/cli";
import { runContext } from "#nexus/cli/operations/runContext.ts";
import { binaryTimeout } from "#tests/utils/binaryTimeout.ts";
import { createRunScope } from "#tests/utils/createRunScope.ts";

import engrenage from "#bin/engrenage";
import metalbrain from "#bin/metalbrain";

test.each([engrenage, metalbrain])(
  "every $name command that is not plumbing states when to consider it",
  { timeout: binaryTimeout },
  async (root) => {
    const { contract } = await runContext.run(
      createRunScope(createReporter({ print() {} })),
      () => {
        return describeHelp(
          program({ root }),
          { path: [], declaration: root },
          { listPlumbing: true },
        );
      },
    );

    expect(listUnconsideredCommands(contract)).toStrictEqual([]);
  },
);
