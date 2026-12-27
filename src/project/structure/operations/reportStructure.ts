import { awaitAll } from "@auaust/toolkit/async";

import {
  assembleStructureReport,
  type StructureReport,
} from "#batiment/structure";
import { createTypescriptImportReader } from "#batiment/typescript";
import { listModuleSources } from "#project/structure/operations/listModuleSources.ts";
import { readScopePackages } from "#project/workspaces";
import type { LoadedConfig } from "#project/config";

export async function reportStructure(
  config: LoadedConfig,
): Promise<StructureReport> {
  const context = await config.resolve("structure.context");

  const [structure, tree, packages] = await awaitAll([
    context.walkAll(),
    config.resolve("scopes"),
    readScopePackages(config),
  ]);

  return assembleStructureReport({
    structure,
    tree,
    packages,
    async readImports() {
      const [sources, resolveImport] = await awaitAll([
        listModuleSources(config),
        config.resolve("importResolver"),
      ]);

      const readImports = createTypescriptImportReader({
        filesystem: config.context.filesystem,
        sources,
        resolveImport,
      });

      return readImports();
    },
  });
}
