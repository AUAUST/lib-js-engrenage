import { getRunContext } from "@auaust/extendo";
import { toOptionKey } from "@auaust/extendo/engine";
import { map } from "@auaust/toolkit/array";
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
import { loadRunConfig, withFindings } from "#tools/extendo";
import type { LoadedConfig } from "#project/config";

interface SyncOptions {
  check: boolean;
  values: Readonly<Record<string, unknown>>;
}

async function syncProject(
  config: LoadedConfig,
  targets: readonly string[],
  { check, values }: SyncOptions,
): Promise<void> {
  const { reporter } = getRunContext();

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
        map(options, ({ name }) => {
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

export default async function (
  targets: readonly string[],
  options: SyncOptions,
): Promise<void> {
  const config = await loadRunConfig();

  await withFindings(config, () => syncProject(config, targets, options));
}
