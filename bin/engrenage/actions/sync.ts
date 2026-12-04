import { record } from "@auaust/toolkit/object";

import {
  listBlockingDiagnostics,
  renderStructureDiagnostic,
} from "#batiment/structure/index.ts";
import { getRunContext, toOptionKey } from "#nexus/cli/index.ts";
import {
  listSyncOptions,
  readSyncFlags,
  runSync,
  settleChanges,
} from "#project/sync/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (
  targets: readonly string[],
  {
    check,
    values,
  }: { check: boolean; values: Readonly<Record<string, unknown>> },
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const blocking = listBlockingDiagnostics(await config.resolve("structure"));

  if (blocking.length > 0) {
    for (const diagnostic of blocking) {
      reporter.error(renderStructureDiagnostic(diagnostic));
    }

    process.exitCode = 1;

    return;
  }

  const { options } = await listSyncOptions(config);

  if (check) {
    reporter.info("Checking synced files...");
  }

  const failures = await runSync(config, {
    ...(targets.length > 0 && { names: targets }),
    flags: readSyncFlags(
      options,
      record(
        options.map(({ name }) => {
          return [name, values[toOptionKey(name)]];
        }),
      ),
    ),
  });

  await settleChanges(config, {
    check,
    failures,
  });
}
