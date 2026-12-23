import {
  assembleStructureReport,
  type StructureReport,
} from "#batiment/structure";
import { readSelectedLanguages } from "#project/environments";
import { createTypescriptImportReader } from "#project/structure/adapters/createTypescriptImportReader.ts";
import { readScopePackages } from "#project/workspaces";
import type { LoadedConfig } from "#project/config";

export async function reportStructure(
  config: LoadedConfig,
): Promise<StructureReport> {
  const [structure, tree, packages] = await Promise.all([
    config.resolve("structure"),
    config.resolve("scopes"),
    readScopePackages(config),
  ]);

  return assembleStructureReport({
    structure,
    tree,
    packages,
    async readImports() {
      const { verbatimModuleSyntax } = await config.resolve("typescript");

      const readImports = createTypescriptImportReader({
        filesystem: config.context.filesystem,
        structure,
        resolveImport: await config.resolve("importResolver"),
        verbatimModuleSyntax,
        languages: await readSelectedLanguages(config),
      });

      return readImports();
    },
  });
}
