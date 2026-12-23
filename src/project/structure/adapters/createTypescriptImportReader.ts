import { posix } from "node:path";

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
import { flat, flatMap } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import { listModuleDeclarations } from "#project/structure/utils/listModuleDeclarations.ts";
import { listModuleExtensions } from "#project/structure/utils/listModuleExtensions.ts";
import type { LanguageEntry } from "#batiment/languages";
import type {
  ImportReader,
  ResolvedSpecifier,
  ResolvedStructure,
} from "#batiment/structure";
import type { Filesystem } from "#foundation/filesystem";
import type { Directory, File } from "#types";

// @debt keeps its own skip list, apart from the structure walk's, so the cycle check skips neither git-ignored files nor the shared skip constants
const ignoredDirectories = ["**/.*", "**/node_modules", "**/dist"];

interface ModuleFiles {
  readonly extensions: readonly string[];
  readonly declarations: readonly string[];
}

function readModuleFiles(languages: readonly LanguageEntry[]): ModuleFiles {
  return {
    extensions: listModuleExtensions(languages),
    declarations: listModuleDeclarations(languages),
  };
}

function isCodeFile(name: string, { extensions, declarations }: ModuleFiles) {
  return (
    extensions.some((extension) => name.endsWith(extension)) &&
    !declarations.some((declaration) => name.endsWith(declaration))
  );
}

async function listCodeFiles(
  filesystem: Filesystem,
  directory: Directory,
  modules: ModuleFiles,
): Promise<string[]> {
  const files = await filesystem.list(directory, {
    skip: ignoredDirectories,
  });

  return files.filter((file) => isCodeFile(posix.basename(file), modules));
}

async function readRuntimeSpecifiers(
  filesystem: Filesystem,
  file: string,
  verbatimModuleSyntax: boolean,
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
 * Reads the runtime imports between the module files of `structure`'s directories
 * with the TypeScript compiler, resolved by `resolveImport`.
 */
export function createTypescriptImportReader({
  filesystem,
  structure,
  resolveImport,
  verbatimModuleSyntax,
  languages,
}: {
  filesystem: Filesystem;
  structure: ResolvedStructure;
  resolveImport(specifier: string, from: File): ResolvedSpecifier | undefined;
  verbatimModuleSyntax: boolean;
  languages: readonly LanguageEntry[];
}): ImportReader {
  return async () => {
    const modules = readModuleFiles(languages);

    const directories = new Set(
      iterable.flatMap(values(structure), (environment) => {
        return environment?.dirs ?? [];
      }),
    );

    const files = new Set(
      flat(
        await Promise.all(
          [...directories].map((directory) => {
            return listCodeFiles(filesystem, directory, modules);
          }),
        ),
      ),
    );

    function resolve(from: string, specifier: string): string | undefined {
      const resolved = resolveImport(specifier, from);

      return (resolved?.kind === "relative" || resolved?.kind === "alias") &&
        files.has(resolved.path)
        ? resolved.path
        : undefined;
    }

    return new Map(
      await Promise.all(
        [...files].map(async (file): Promise<[string, string[]]> => {
          const targets = new Set(
            iterable.flatMap(
              await readRuntimeSpecifiers(
                filesystem,
                file,
                verbatimModuleSyntax,
              ),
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
