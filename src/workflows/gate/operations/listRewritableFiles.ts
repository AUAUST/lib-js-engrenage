import { filter, map, some } from "@auaust/toolkit/array";

import { listFileReaders } from "#workflows/gate/operations/listFileReaders.ts";
import type { LoadedConfig } from "#project/config";
import type { Files } from "#types";

/**
 * Those of `files` a `generate` or `fixes` step reads, so may rewrite,
 * for any audience.
 *
 * @throws {Error} When git fails, or a resource names an unknown step.
 */
export async function listRewritableFiles(
  config: LoadedConfig,
  files: Files,
): Promise<Files> {
  const readers = await listFileReaders(config, files);

  if (readers.size === 0) {
    return files;
  }

  const contributions = await config.context.registry.contributions(
    "gate.steps",
    config,
  );

  const rewriting = map(
    filter(contributions, ({ entry: { stage } }) => {
      return stage === "generate" || stage === "fixes";
    }),
    ({ entry }) => entry.name,
  );

  return filter(files, (file) => {
    const names = readers.get(file);

    return names === undefined || some(rewriting, (name) => names.has(name));
  });
}
