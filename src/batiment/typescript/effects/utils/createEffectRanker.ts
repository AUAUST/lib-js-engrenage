import { join, posix, relative } from "node:path";

import type {
  Program,
  SourceFile,
  Symbol,
  Node as TsNode,
  TypeChecker,
} from "typescript";

import { every, find } from "@auaust/toolkit/array";
import { endsWith, includes, startsWith } from "@auaust/toolkit/string";

import {
  rankMember,
  rankUnit,
  type EffectRanks,
  type RankedTarget,
  type ResolvedEffects,
} from "#batiment/effects";
import { noFallback } from "#batiment/effects/constants";
import { toPosixPath } from "#batiment/files";
import { readDeclaredLevel } from "#batiment/typescript/effects/utils/readDeclaredLevel.ts";
import type { EntityIndex } from "#batiment/structure";
import type { EffectHost } from "#batiment/typescript/effects/ports";
import type { RankedUnit } from "#batiment/typescript/effects/types";
import type { Directory, File } from "#types";

const scriptExtension = /\.[cm]?jsx?$/;

/**
 * Whether the ambient module `name`, quoted and holding at most one `*`,
 * declares `specifier`.
 */
function isDeclaredBy(name: string, specifier: string): boolean {
  const pattern = name.slice(1, -1);
  const star = pattern.indexOf("*");

  if (star === -1) {
    return pattern === specifier;
  }

  return (
    specifier.length >= pattern.length - 1 &&
    startsWith(specifier, pattern.slice(0, star)) &&
    endsWith(specifier, pattern.slice(star + 1))
  );
}

/**
 * Ranks a file's imported modules and bindings, and globals no source ranks, by
 * `effects`; a module a bundler erases ranks by `erased`, keyed by glob on its
 * specifier's last segment.
 */
export function createEffectRanker({
  program,
  checker,
  entities,
  effects,
  erased,
  host,
  root,
}: {
  program: Program;
  checker: TypeChecker;
  entities: EntityIndex;
  effects: ResolvedEffects;
  erased: EffectRanks;
  host: EffectHost;
  root: Directory;
}) {
  const { SymbolFlags, resolveModuleName, sys } = host.compiler;

  // @debt erased ranks match the specifier's last segment, not the whole specifier as other unit globs do, since `matchesGlob`'s `**` skips `.` and `..` segments; a bundler erasing by directory cannot be stated
  const erasing: ResolvedEffects = {
    ...effects,
    ranks: [erased],
    fallback: noFallback,
  };

  function rankedModule(specifier: string, target: RankedTarget): RankedUnit {
    return { unit: `the module \`${specifier}\``, target };
  }

  /**
   * The rank of the module `specifier` loads when a bundler erases it,
   * `undefined` for any other.
   */
  function rankErased(specifier: string): RankedUnit | undefined {
    const { level, evaluation } = rankUnit(erasing, posix.basename(specifier));

    return level === undefined
      ? undefined
      : rankedModule(specifier, { evaluation, invocation: level });
  }

  /**
   * The configured `project` fallback rank of code lint cannot rank,
   * `undefined` while unset.
   */
  function rankUnrankable(): RankedUnit | undefined {
    const { project: fallback } = effects.fallback;

    return fallback === undefined
      ? undefined
      : {
          unit: "a module lint cannot rank",
          target: { evaluation: fallback, invocation: fallback },
        };
  }

  function isExternal(file: SourceFile) {
    // @debt A `/node_modules/` substring decides what is external; a symlinked workspace package resolves to its real path and may fall through `entityOf` unranked and unreported.
    return (
      program.isSourceFileFromExternalLibrary(file) ||
      includes(file.fileName, "/node_modules/")
    );
  }

  function isLibrary(file: SourceFile) {
    return program.isSourceFileDefaultLibrary(file) || isExternal(file);
  }

  /**
   * The configured `project` fallback level of the global `name` when no source
   * ranks it, `undefined` while unset or when TypeScript's libraries, a package
   * or the checker itself declares it.
   */
  function rankUnrankedGlobal(name: string): string | undefined {
    const { project: fallback } = effects.fallback;

    if (fallback === undefined) {
      return;
    }

    const symbol = checker.resolveName(
      name,
      undefined,
      SymbolFlags.Value,
      false,
    );

    if (symbol === undefined) {
      return fallback;
    }

    const declarations = symbol.getDeclarations() ?? [];

    return declarations.length > 0 &&
      every(declarations, (declaration) => {
        return !isLibrary(declaration.getSourceFile());
      })
      ? fallback
      : undefined;
  }

  const declaredLevels = new Map<TsNode, string | undefined>();

  /**
   * The invocation level the effect doc tag of `declaration` declares, read once.
   */
  function rankDeclared(declaration: TsNode): string | undefined {
    if (!declaredLevels.has(declaration)) {
      declaredLevels.set(declaration, readDeclaredLevel(declaration, host));
    }

    return declaredLevels.get(declaration);
  }

  function rankInternal(file: File): RankedUnit | undefined {
    const declaring = entities.entityOf(file);

    if (declaring === undefined) {
      return;
    }

    const relativePath = toPosixPath(
      relative(join(root, declaring.path), file),
    );

    return {
      unit: declaring.role === undefined
        ? relativePath
        : `${declaring.role} (${relativePath})`,
      // @debt A value declared in a local ambient `declare module` resolves to the unranked `declarations` role, so a ranked importer of that module is reported as importing an unranked target.
      target: (
        declaring.effects ?? {
          evaluation: undefined,
          invocation: undefined,
        }
      ),
    };
  }

  function declarationOf(symbol: Symbol | undefined) {
    if (symbol === undefined) {
      return;
    }

    const target = (symbol.flags & SymbolFlags.Alias) === 0
      ? symbol
      : checker.getAliasedSymbol(symbol);

    if (
      target.declarations?.length === 0 ||
      (target.flags & SymbolFlags.Value) === 0
    ) {
      return;
    }

    // @debt Only the first declaration ranks a merged symbol; declarations spread over several files may rank differently.
    return target.declarations?.[0];
  }

  /**
   * The rank of the module `specifier` loads, `module` once resolved: its role's
   * ceilings, else its configured rank, else the `packages` fallback when
   * external; unresolved, the `project` fallback.
   */
  function rankModule(
    module: Symbol | undefined,
    specifier: string,
  ): RankedUnit | undefined {
    const file = module?.declarations?.[0]?.getSourceFile();

    if (file === undefined) {
      return rankUnrankable();
    }

    if (!isExternal(file)) {
      return rankInternal(file.fileName);
    }

    const { level, evaluation } = rankUnit(effects, specifier);

    return evaluation === undefined
      ? undefined
      : rankedModule(specifier, { evaluation, invocation: level });
  }

  /**
   * The rank of the module a static import of `specifier` from `importer` would
   * load, where the program holds no such import to resolve.
   */
  function rankLoaded(
    specifier: string,
    importer: File,
  ): RankedUnit | undefined {
    const erasedRank = rankErased(specifier);

    if (erasedRank !== undefined) {
      return erasedRank;
    }

    const options = program.getCompilerOptions();

    const loaded = resolveModuleName(specifier, importer, options, sys)
      .resolvedModule?.resolvedFileName;

    if (loaded === undefined) {
      return rankModule(
        find(checker.getAmbientModules(), ({ name }) => {
          return isDeclaredBy(name, specifier);
        }),
        specifier,
      );
    }

    const file = program.getSourceFile(loaded);

    if (file !== undefined) {
      return rankModule(checker.getSymbolAtLocation(file), specifier);
    }

    return scriptExtension.test(loaded) &&
      (options.allowJs ?? options.checkJs) !== true
      ? rankUnrankable()
      : rankInternal(loaded);
  }

  /**
   * The rank of the member path `path` of the binding `specifier` exports, its
   * export's name first, that `symbol` declares, the `packages` fallback for an
   * external binding nothing ranks.
   */
  function rankBinding(
    symbol: Symbol | undefined,
    specifier: string,
    path: readonly string[],
  ): RankedUnit | undefined {
    const declaration = declarationOf(symbol);

    if (declaration === undefined) {
      return;
    }

    const file = declaration.getSourceFile();

    if (!isExternal(file)) {
      const ranked = rankInternal(file.fileName);
      const declared = rankDeclared(declaration);

      return ranked === undefined || declared === undefined
        ? ranked
        : {
            unit: ranked.unit,
            target: { ...ranked.target, invocation: declared },
          };
    }

    const { level: invocation } = rankMember(effects, specifier, path);

    return invocation === undefined
      ? undefined
      : rankedModule(specifier, {
          evaluation: rankUnit(effects, specifier).evaluation,
          invocation,
        });
  }

  /**
   * The rank of invoking, else reading, `path`, from its export's name, on the
   * binding `symbol` declares; a read takes the longest ranked path prefixing
   * it; `undefined` when none or internal.
   */
  function rankAccess(
    symbol: Symbol | undefined,
    specifier: string,
    path: readonly string[],
    invoked: boolean,
  ): RankedUnit | undefined {
    if (invoked) {
      return rankBinding(symbol, specifier, path);
    }

    const declaration = declarationOf(symbol);

    if (declaration === undefined || !isExternal(declaration.getSourceFile())) {
      return;
    }

    // @debt a read through a ranked callable member (`stderr.cork.length`) charges that member's rank, though reading a function's properties observes nothing
    const { member } = rankMember(effects, specifier, path);

    return member === undefined
      ? undefined
      : rankedModule(specifier, {
          evaluation: rankUnit(effects, specifier).evaluation,
          invocation: member,
        });
  }

  return {
    rankErased,
    rankUnrankable,
    rankUnrankedGlobal,
    rankModule,
    rankLoaded,
    rankAccess,
    rankDeclared,
  };
}
