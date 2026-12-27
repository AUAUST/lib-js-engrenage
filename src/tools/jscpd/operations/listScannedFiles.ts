import { matchesGlob } from "node:path";

import {
  assemble,
  filter,
  filterMap,
  flatMap,
  some,
  toDeduplicated,
} from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { values } from "@auaust/toolkit/object";

import { findFileExtension } from "#batiment/languages";
import { listLocationGlobs, type LoadedConfig } from "#project/config";
import { listForeignNamespaces } from "#project/environments";
import { listUnignoredFiles } from "#tools/git";
import type { Files, Globs } from "#types";

/**
 * The files of the active foreign namespaces written in a language each selects,
 * but those Git ignores and those in `uncommitted`.
 */
async function listForeignFiles(
  config: LoadedConfig,
  uncommitted: Globs,
): Promise<Files> {
  const namespaces = await listForeignNamespaces(config);

  const scanned = filterMap(namespaces, ({ globs, extensions }) => {
    const selected = flatMap(values(extensions), (listed) => listed);

    return selected.length === 0 ? undefined : { globs, extensions: selected };
  });

  if (scanned.length === 0) {
    return [];
  }

  const { root, filesystem } = config.context;

  const [unignored, candidates] = await awaitAll([
    listUnignoredFiles(root),
    filesystem.glob(
      flatMap(scanned, ({ globs }) => globs),
      { exclude: uncommitted },
    ),
  ]);

  const tracked = new Set(unignored);

  return filter(candidates, (file) => {
    return (
      tracked.has(file) &&
      some(scanned, ({ globs, extensions }) => {
        // @debt matches any selected extension the file ends with, where `LanguageRegistry.languageOf` picks the language of its longest registered one (BL-61882c)
        return (
          findFileExtension(file, extensions) !== undefined &&
          some(globs, (glob) => matchesGlob(file, glob))
        );
      })
    );
  });
}

/**
 * The files jscpd scans: those of every environment and those of each active
 * foreign namespace in the languages it selects, which jscpd reads by its own
 * formats, but generated files, fixtures, barrels and the files Git ignores or
 * engrenage leaves uncommitted in foreign namespaces.
 */
export async function listScannedFiles(config: LoadedConfig): Promise<Files> {
  const [
    files,
    resources,
  ] = await awaitAll([config.resolve("files"), config.resolve("resources")]);

  const barrels = resources.get("typescript.barrels")?.location;

  const excluded = assemble(
    files.generated,
    files.fixtures,
    barrels != null && listLocationGlobs(barrels),
  );

  const uncommitted = flatMap(
    resources.list({ committed: false }),
    ({ location }) => listLocationGlobs(location),
  );

  const [environments, foreign] = await awaitAll([
    config.context.filesystem.glob([...files.published, ...files.private]),
    listForeignFiles(config, uncommitted),
  ]);

  return filter(toDeduplicated([...environments, ...foreign]), (file) => {
    return !some(excluded, (glob) => matchesGlob(file, glob));
  });
}
