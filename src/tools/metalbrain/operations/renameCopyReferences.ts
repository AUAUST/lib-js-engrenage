import { extname } from "node:path";

import { deduplicate } from "@auaust/toolkit/array";

import { engrenage, metalbrain } from "#constants";
import { loadDeclaredSource } from "#tools/metalbrain/adapters/loadDeclaredSource.ts";
import { listMarkedFiles } from "#tools/metalbrain/operations/listMarkedFiles.ts";
import { loadReferenceRenamer } from "#tools/metalbrain/operations/loadReferenceRenamer.ts";
import { declaresMetalbrain } from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";
import type { Directory, Files } from "#types";

/**
 * Extensions of the files naming modules: scripts, and the JSON configs
 * resolving them.
 */
const importingExtensions: ReadonlySet<string> = new Set([
  ".ts",
  ".tsx",
  ".mts",
  ".cts",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".json",
]);

const copySpecifier = new RegExp(
  String.raw`${RegExp.escape(engrenage)}/(?:future/)?metalbrain/[\w./-]*\w`,
  "gu",
);

async function listImportingFiles(root: Directory): Promise<Files> {
  const { listUnignoredFiles } = await import("#tools/git");

  const files = await listUnignoredFiles(root);

  return files.filter((file) => importingExtensions.has(extname(file)));
}

/**
 * Stages, in the project of `config`, the new name of each import and reference
 * naming engrenage for what metalbrain's own package holds: in the files whose
 * `@reference` markers sync reads and, except in engrenage's own project, whose
 * imports name the copy it holds, in scripts and JSON files.
 *
 * @throws {Error} The project does not declare the package, or declares it
 * without having it installed or configured.
 */
export async function renameCopyReferences(
  config: LoadedConfig,
): Promise<void> {
  const { root, filesystem } = config.context;

  if (!(await declaresMetalbrain(root))) {
    throw new Error(
      `${root} does not declare ${metalbrain}: install it first, its names replacing those of ${engrenage}`,
    );
  }

  const source = await loadDeclaredSource(config);

  const { optional: manifest } = await config.resolve("packageJson");

  const [rename, marked, importing] = await Promise.all([
    loadReferenceRenamer(root),
    listMarkedFiles(source),
    manifest.name === engrenage ? [] : listImportingFiles(root),
  ]);

  for (const file of deduplicate([...marked, ...importing])) {
    const content = await filesystem.read(file);

    const renamed = content?.replaceAll(copySpecifier, (specifier) => {
      return rename(specifier) ?? specifier;
    });

    if (renamed !== undefined && renamed !== content) {
      await filesystem.write(file, renamed);
    }
  }
}
