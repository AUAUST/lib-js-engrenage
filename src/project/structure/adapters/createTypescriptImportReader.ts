import {
  createSourceFile,
  isExportDeclaration,
  isImportDeclaration,
  isStringLiteral,
  ModuleKind,
  ScriptTarget,
  transpileModule,
} from "typescript";

import { iterable } from "@auaust/toolkit";
import { flatMap, map } from "@auaust/toolkit/array";

import type { ImportReader, ResolvedSpecifier } from "#batiment/structure";
import type { Filesystem } from "#foundation/filesystem";
import type { ModuleSource } from "#project/structure/types";
import type { File } from "#types";

async function readRuntimeSpecifiers(
  filesystem: Filesystem,
  { file, verbatimModuleSyntax }: ModuleSource,
): Promise<string[]> {
  const content = await filesystem.read(file);

  if (content === undefined) {
    throw new Error(`${file} was listed but cannot be read`);
  }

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
    if (isImportDeclaration(statement)) {
      return isStringLiteral(statement.moduleSpecifier)
        ? [statement.moduleSpecifier.text]
        : [];
    }

    if (
      isExportDeclaration(statement) &&
      statement.moduleSpecifier !== undefined
    ) {
      return isStringLiteral(statement.moduleSpecifier)
        ? [statement.moduleSpecifier.text]
        : [];
    }

    return [];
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
  filesystem: Filesystem;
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
      await Promise.all(
        map(sources, async (source): Promise<[string, string[]]> => {
          const { file } = source;

          const targets = new Set(
            iterable.flatMap(
              await readRuntimeSpecifiers(filesystem, source),
              (specifier) => {
                const target = resolve(file, specifier);

                return target === undefined ? [] : [target];
              },
            ),
          );

          return [file, [...targets]];
        }),
      ),
    );
  };
}
