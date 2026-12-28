import { filter, join, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { packages } from "#constants";
import { runGateBinary, type GateResult } from "#project/gate";
import { resolveTscArguments } from "#tools/typescript/operations/resolveTscArguments.ts";
import { describeUncheckedInstances } from "#tools/typescript/utils/describeUncheckedInstances.ts";
import { describeUncheckedTests } from "#tools/typescript/utils/describeUncheckedTests.ts";
import type { LoadedConfig } from "#project/config";

export async function checkTypes(config: LoadedConfig): Promise<GateResult> {
  const {
    runs,
    skipped,
    skippedTests,
  } = await resolveTscArguments(config, ["--pretty", "false"]);

  const results = await awaitAll(
    map(runs, (args) => {
      return runGateBinary(
        config.context.root,
        packages.typescript,
        args,
        "tsc",
      );
    }),
  );

  const failed = filter(results, ({ ok }) => !ok);

  const warnings = filter(
    [describeUncheckedTests(skippedTests), describeUncheckedInstances(skipped)],
    (warning) => warning !== undefined,
  );

  return {
    ok: failed.length === 0,
    output: join(
      map(failed, ({ output }) => output),
      "\n",
    ),
    ...(warnings.length === 0 ? {} : { warnings: join(warnings, "\n") }),
  };
}
