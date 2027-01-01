import { filter, flatMap } from "@auaust/toolkit/array";
import { mapValues } from "@auaust/toolkit/object";

import { listFileReaders } from "#workflows/gate/operations/listFileReaders.ts";
import type { LoadedConfig } from "#project/config";
import type { GateChanges } from "#project/gate";
import type { Files } from "#types";
import type { GateStep } from "#workflows/gate/apis";

/**
 * Of each stage's steps, those reading any of the `changes`, each bound to the
 * ones it reads, whatever changes it is then run on.
 *
 * @throws {Error} When git fails, or a resource names an unknown step.
 */
export async function selectSteps<Stage extends string>(
  config: LoadedConfig,
  stages: Readonly<Record<Stage, readonly GateStep[]>>,
  { files, removed }: GateChanges,
): Promise<Record<Stage, readonly GateStep[]>> {
  const readers = await listFileReaders(config, [...files, ...removed]);

  function listRead(step: string, changed: Files): Files {
    return filter(changed, (file) => {
      return readers.get(file)?.has(step) ?? true;
    });
  }

  return mapValues(stages, (steps) => {
    return flatMap(steps, (step): GateStep[] => {
      const read: GateChanges = {
        files: listRead(step.name, files),
        removed: listRead(step.name, removed),
      };

      return read.files.length + read.removed.length === 0
        ? []
        : [{ ...step, run: () => step.run(read) }];
    });
  });
}
