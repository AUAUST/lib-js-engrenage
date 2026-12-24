import {
  createReporter,
  renderDenseEntry,
  type Reporter,
} from "@auaust/extendo/reports";
import { map } from "@auaust/toolkit/iterable";

import {
  listBlockingDiagnostics,
  renderStructureDiagnostic,
} from "#batiment/structure";
import { formatSyncResult } from "#foundation/filesystem";
import { collectChanges, formatSyncFailure, runSync } from "#project/sync";
import type { LoadedConfig } from "#project/config";
import type { GateResult } from "#project/gate";

function createRecordingReporter(problems: string[]): Reporter {
  return createReporter({
    print(entry, kind) {
      if (kind === "error" || kind === "warn") {
        problems.push(...renderDenseEntry(entry));
      }
    },
  });
}

export async function runSyncCheck(config: LoadedConfig): Promise<GateResult> {
  const context = await config.resolve("structure.context");

  const blocking = listBlockingDiagnostics(await context.walkAll());

  if (blocking.length > 0) {
    return {
      ok: false,
      output: blocking.map(renderStructureDiagnostic).join("\n"),
    };
  }

  const problems: string[] = [];

  const copy = config.context.copy({
    reporter: createRecordingReporter(problems),
  });

  const failures = await runSync(copy);

  const outdated = await collectChanges(copy, { check: true });

  return {
    ok: outdated.length === 0 && failures.length === 0,
    output: [
      ...map(outdated, formatSyncResult),
      ...map(failures, formatSyncFailure),
    ].join("\n"),
    ...(problems.length > 0 && { warnings: problems.join("\n") }),
  };
}
