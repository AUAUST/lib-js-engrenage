import { join, some } from "@auaust/toolkit/array";
import { endsWith, split } from "@auaust/toolkit/string";

import { everyTypescriptExtension } from "#batiment/typescript/constants";
import { checkTypes } from "#tools/typescript/tsc/operations/checkTypes.ts";
import type { LoadedConfig } from "#project/config";
import type { GateChanges, GateResult } from "#project/gate";
import type { Files } from "#types";

const diagnosticStart = /^(?<file>\S.*?)\(\d+,\d+\): /u;

const continuation = /^\s/u;

function listDiagnosticsIn(output: string, files: Files): string[] {
  const named = new Set(files);

  const kept = new Set<string>();

  let diagnostic: string[] = [];

  let isKept = false;

  function settle(): void {
    if (isKept) {
      kept.add(join(diagnostic, "\n"));
    }
  }

  for (const line of split(output, /\r?\n/u)) {
    if (continuation.test(line)) {
      diagnostic.push(line);

      continue;
    }

    settle();

    diagnostic = [line];

    isKept = named.has(diagnosticStart.exec(line)?.groups?.["file"] ?? "");
  }

  settle();

  return [...kept];
}

/**
 * Checks the whole project's types when `files` hold a TypeScript file, failing
 * only over the diagnostics located in them.
 */
export async function checkFileTypes(
  config: LoadedConfig,
  { files }: GateChanges,
): Promise<GateResult> {
  const holdsTypescript = some(files, (file) => {
    return some(everyTypescriptExtension, (extension) => {
      return endsWith(file, extension);
    });
  });

  if (!holdsTypescript) {
    return { ok: true, output: "" };
  }

  const { ok, output } = await checkTypes(config);

  const diagnostics = ok ? [] : listDiagnosticsIn(output, files);

  return { ok: diagnostics.length === 0, output: join(diagnostics, "\n") };
}
