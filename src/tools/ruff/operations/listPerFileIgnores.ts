import {
  flatMap,
  groupBy,
  map,
  toDeduplicated,
  toSorted,
} from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { freeze, mapValues } from "@auaust/toolkit/object";

import { loadLazy } from "#foundation/modules";
import type { TomlTable } from "#foundation/toml";
import type { LoadedConfig } from "#project/config";
import type { PerFileIgnoreEntry } from "#tools/ruff/ports";

/**
 * The `[lint.per-file-ignores]` table of the `ruff.ignores` entries of the
 * project's active extensions: each glob an entry resolves, with the rules of
 * every entry resolving it.
 */
export async function listPerFileIgnores(
  config: LoadedConfig,
): Promise<TomlTable> {
  const contributions = await config.context.registry.contributions(
    "ruff.ignores",
    config,
  );

  // @debt a slot's type reaches a program only when some file imports the port declaring it, so the entry type is named here for tsconfigs whose files never import it otherwise
  const ignores = await awaitAll(
    map(contributions, async ({ entry }: { entry: PerFileIgnoreEntry }) => {
      const files = await (await loadLazy(entry))(config);

      return map(files, (file) => {
        return { file, rules: entry.rules };
      });
    }),
  );

  const byFile = groupBy(
    flatMap(ignores, (fileIgnores) => fileIgnores),
    "file",
  );

  return freeze(
    mapValues(byFile, (fileIgnores = []) => {
      return toSorted(
        toDeduplicated(
          flatMap(fileIgnores, ({ rules }) => {
            return rules;
          }),
        ),
      );
    }),
  );
}
