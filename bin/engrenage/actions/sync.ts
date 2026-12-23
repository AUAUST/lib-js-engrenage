import { getRunContext } from "@auaust/extendo";
import { toOptionKey } from "@auaust/extendo/engine";
import { record } from "@auaust/toolkit/object";

import {
  listBlockingDiagnostics,
  renderStructureDiagnostic,
} from "#batiment/structure";
import {
  listSyncOptions,
  readSyncFlags,
  runSync,
  settleChanges,
} from "#project/sync";
import { loadRunConfig } from "#tools/extendo";

export default async function (
  targets: readonly string[],
  {
    check,
    values,
  }: { check: boolean; values: Readonly<Record<string, unknown>> },
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const context = await config.resolve("structure.context");

  const blocking = listBlockingDiagnostics(await context.walkAll());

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
