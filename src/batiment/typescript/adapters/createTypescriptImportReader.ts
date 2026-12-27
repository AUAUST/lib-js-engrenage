import { flatMap, map, toDeduplicated } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import type { ReadableFilesystem } from "#batiment/files";
import type { ImportReader, ResolvedSpecifier } from "#batiment/structure";
import type { ModuleSource } from "#batiment/typescript/types";
import type { File } from "#types";

async function readRuntimeSpecifiers(
  filesystem: ReadableFilesystem,
  { file, verbatimModuleSyntax }: ModuleSource,
): Promise<string[]> {
  const content = await filesystem.read(file);

  if (content === undefined) {
    throw new Error(`${file} was listed but cannot be read`);
  }

  const {
    createSourceFile,
    isExportDeclaration,
    isImportDeclaration,
    isStringLiteral,
    ModuleKind,
    ScriptTarget,
    transpileModule,
  } = await import("typescript");

  const { outputText } = transpileModule(content, {
    fileName: file,
    compilerOptions: {
      module: ModuleKind.ESNext,
      target: ScriptTarget.Latest,
      verbatimModuleSyntax,
    },
  });

  const emitted = createSourceFile(file, outputText, ScriptTarget.Latest);

  return flatMap(emitted.statements, (statement): string[] => {
    if (!isImportDeclaration(statement) && !isExportDeclaration(statement)) {
      return [];
    }

    const { moduleSpecifier } = statement;

    return moduleSpecifier !== undefined && isStringLiteral(moduleSpecifier)
      ? [moduleSpecifier.text]
      : [];
  });
}

// @debt without `verbatimModuleSyntax`, elision is decided per file as under `isolatedModules`, so a value-style re-export of a type-only module still counts as a runtime edge
/**
 * Reads the runtime imports between the files of `sources` with the TypeScript
 * compiler, each resolved from its importer by `resolveImport`.
 */
export function createTypescriptImportReader({
  filesystem,
  sources,
  resolveImport,
}: {
  filesystem: ReadableFilesystem;
  sources: readonly ModuleSource[];
  resolveImport(specifier: string, from: File): ResolvedSpecifier | undefined;
}): ImportReader {
  return async () => {
    const files = new Set(map(sources, ({ file }) => file));

    function resolve(from: string, specifier: string): string | undefined {
      const resolved = resolveImport(specifier, from);

      return (resolved?.kind === "relative" || resolved?.kind === "alias") &&
        files.has(resolved.path)
        ? resolved.path
        : undefined;
    }

    return new Map(
      await awaitAll(
        map(sources, async (source): Promise<[string, string[]]> => {
          const { file } = source;

          const targets = flatMap(
            await readRuntimeSpecifiers(filesystem, source),
            (specifier) => {
              const target = resolve(file, specifier);

              return target === undefined ? [] : [target];
            },
          );

          return [file, toDeduplicated(targets)];
        }),
      ),
    );
  };
}
