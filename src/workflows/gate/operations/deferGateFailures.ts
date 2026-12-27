import { mkdir, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import { join, map } from "@auaust/toolkit/array";

import { resolveWithin } from "#foundation/filesystem";
import { isOnMainBranch, writeIndexTree } from "#tools/git";
import { handoverType } from "#tools/git/constants";
import { deferredFailuresFile } from "#workflows/gate/constants";
import type { LoadedConfig } from "#project/config";
import type {
  DeferredFailures,
  GateEntry,
  GateRunReport,
} from "#workflows/gate/types";

const step = "handover";

/**
 * Off the main branch, moves the failures of a staged gate run a handover commit
 * may hold to `checkHandover`, which knows the commit's type; on it, tells how
 * to hold the work instead. The returned warning states either.
 */
export async function deferGateFailures(
  config: LoadedConfig,
  report: GateRunReport,
): Promise<GateRunReport> {
  const { root } = config.context;

  const resources = await config.resolve("resources");

  const file = resolveWithin(
    resources.path("cache.gate"),
    deferredFailuresFile,
  );

  await rm(file, { force: true });

  const { failures, warnings, binding = false } = report;

  if (failures.length === 0 || binding) {
    return report;
  }

  function warn(output: string): GateEntry[] {
    return [...warnings, { step, output }];
  }

  if (await isOnMainBranch(root)) {
    return {
      ...report,
      warnings: warn(
        `To hold unfinished work, commit it on another branch as \`${handoverType}: <summary>\`, which may fail these checks.`,
      ),
    };
  }

  const deferred: DeferredFailures = {
    tree: await writeIndexTree(root),
    failures,
  };

  await mkdir(dirname(file), { recursive: true });

  await writeFile(file, `${JSON.stringify(deferred, undefined, 2)}\n`);

  return {
    ...report,
    failures: [],
    warnings: warn(
      `Failing steps: ${join(
        map(failures, ({ step: name }) => {
          return name;
        }),
        ", ",
      )}. Only a \`${handoverType}\` commit may hold them.`,
    ),
  };
}
