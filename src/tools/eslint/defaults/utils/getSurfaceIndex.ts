import type { Program, SourceFile, Symbol } from "typescript";

import {
  assemble,
  filter,
  findLast,
  flatMap,
  map,
  some,
} from "@auaust/toolkit/array";
import { cache, memoize, once } from "@auaust/toolkit/function";

import { indexRoleName } from "#batiment/roles/constants";
import { resolveExportedSymbol } from "#tools/eslint/defaults/utils/resolveExportedSymbol.ts";
import type { EntityIndex } from "#batiment/structure";
import type { SurfaceIndex } from "#tools/eslint/defaults/apis";
import type { SurfaceReach } from "#tools/eslint/defaults/types";
import type { Directory, File } from "#types";

type ReachCheck = (target: Symbol, files: readonly SourceFile[]) => boolean;

function createSurfaceIndex(
  program: Program,
  entities: EntityIndex,
): SurfaceIndex {
  const checker = program.getTypeChecker();

  function resolve(symbol: Symbol): Symbol {
    return resolveExportedSymbol(checker, symbol);
  }

  const moduleExports = memoize((file: SourceFile): ReadonlySet<Symbol> => {
    const module = checker.getSymbolAtLocation(file);

    return new Set(
      module === undefined
        ? []
        : map(checker.getExportsOfModule(module), resolve),
    );
  });

  function collectExports(files: readonly SourceFile[]): ReadonlySet<Symbol> {
    return new Set(
      flatMap(files, (file) => {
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
      filter(program.getSourceFiles(), ({ fileName }) => {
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
        found.set(domain, assemble(found.get(domain), [file]));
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
      return some(files, ({ fileName }) => {
        const domain = domainOf(fileName);

        return domain !== undefined && domainExports(domain).has(target);
      });
    },
    module(target, files) {
      return some(files, (file) => moduleExports(file).has(target));
    },
  };

  function isExported(symbol: Symbol, reach: SurfaceReach): boolean {
    const target = resolve(symbol);

    const files = map(target.declarations ?? [], (declaration) => {
      return declaration.getSourceFile();
    });

    return reaches[reach](target, files);
  }

  return { isExported };
}

function createProgramIndexes(entities: EntityIndex) {
  function index(program: Program): SurfaceIndex {
    return createSurfaceIndex(program, entities);
  }

  return cache(index);
}

const programIndexesOf = cache(createProgramIndexes);

/**
 * The surface index of `program`, created on first use and shared by every
 * rule linting it.
 */
export function getSurfaceIndex(
  program: Program,
  entities: EntityIndex,
): SurfaceIndex {
  return programIndexesOf(entities)(program);
}
