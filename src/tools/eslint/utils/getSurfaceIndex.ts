import {
  SymbolFlags,
  type Program,
  type SourceFile,
  type Symbol,
} from "typescript";

import { findLast } from "@auaust/toolkit/array";
import { memoize, once } from "@auaust/toolkit/function";

import { indexRoleName } from "#batiment/roles/constants";
import type { EntityIndex } from "#batiment/structure/index";
import type { SurfaceIndex } from "#tools/eslint/apis/SurfaceIndex";
import type { SurfaceReach } from "#tools/eslint/types/SurfaceReach";
import type { Directory } from "#types/Directory";
import type { File } from "#types/File";

type ReachCheck = (target: Symbol, files: readonly SourceFile[]) => boolean;

const indexes = new WeakMap<EntityIndex, WeakMap<Program, SurfaceIndex>>();

function createSurfaceIndex(
  program: Program,
  entities: EntityIndex,
): SurfaceIndex {
  const checker = program.getTypeChecker();

  function resolve(symbol: Symbol): Symbol {
    return checker.getExportSymbolOfSymbol(
      (symbol.flags & SymbolFlags.Alias) === 0
        ? symbol
        : checker.getAliasedSymbol(symbol),
    );
  }

  const moduleExports = memoize((file: SourceFile): ReadonlySet<Symbol> => {
    const module = checker.getSymbolAtLocation(file);

    return new Set(
      module === undefined
        ? []
        : checker.getExportsOfModule(module).map(resolve),
    );
  });

  function collectExports(files: readonly SourceFile[]): ReadonlySet<Symbol> {
    return new Set(
      files.flatMap((file) => {
        return [...moduleExports(file)];
      }),
    );
  }

  function domainOf(file: File): Directory | undefined {
    const lineage = entities.entityOf(file)?.lineage ?? [];

    return findLast(lineage, ({ kind }) => kind === "domain")?.path;
  }

  const packageExports = once(() => {
    return collectExports(
      program.getSourceFiles().filter(({ fileName }) => {
        return entities.entrySubpathOf(fileName) !== undefined;
      }),
    );
  });

  const domainIndexes = once(() => {
    const found = new Map<Directory, SourceFile[]>();

    for (const file of program.getSourceFiles()) {
      const domain = entities.entityOf(file.fileName)?.role === indexRoleName
        ? domainOf(file.fileName)
        : undefined;

      if (domain !== undefined) {
        found.set(domain, [...(found.get(domain) ?? []), file]);
      }
    }

    return found;
  });

  const domainExports = memoize((domain: Directory): ReadonlySet<Symbol> => {
    return collectExports(domainIndexes().get(domain) ?? []);
  });

  const reaches: Readonly<Record<SurfaceReach, ReachCheck>> = {
    package(target) {
      return packageExports().has(target);
    },
    domain(target, files) {
      return files.some(({ fileName }) => {
        const domain = domainOf(fileName);

        return domain !== undefined && domainExports(domain).has(target);
      });
    },
    module(target, files) {
      return files.some((file) => moduleExports(file).has(target));
    },
  };

  function isExported(symbol: Symbol, reach: SurfaceReach): boolean {
    const target = resolve(symbol);

    const files = (target.declarations ?? []).map((declaration) => {
      return declaration.getSourceFile();
    });

    return reaches[reach](target, files);
  }

  return { isExported };
}

/**
 * The surface index of `program`, created on first use and shared by every
 * rule linting it.
 */
export function getSurfaceIndex(
  program: Program,
  entities: EntityIndex,
): SurfaceIndex {
  let programs = indexes.get(entities);

  if (programs === undefined) {
    programs = new WeakMap();
    indexes.set(entities, programs);
  }

  let index = programs.get(program);

  if (index === undefined) {
    index = createSurfaceIndex(program, entities);
    programs.set(program, index);
  }

  return index;
}
