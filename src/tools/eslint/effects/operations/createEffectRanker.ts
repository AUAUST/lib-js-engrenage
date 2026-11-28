import { join, posix } from "node:path";

import {
  SymbolFlags,
  type Program,
  type SourceFile,
  type Symbol,
  type Node as TsNode,
  type TypeChecker,
} from "typescript";

import { noFallback } from "#batiment/effects/constants";
import {
  rankMember,
  rankUnit,
  type EffectRanks,
  type RankedTarget,
  type ResolvedEffects,
} from "#batiment/effects/index";
import { relativeWithin } from "#foundation/filesystem/index";
import { readDeclaredLevel } from "#tools/eslint/effects/utils/readDeclaredLevel";
import type { EntityIndex } from "#batiment/structure/index";
import type { TagDeclaration } from "#project/docs/index";
import type { RankedUnit } from "#tools/eslint/effects/types/RankedUnit";
import type { Directory } from "#types/Directory";

/**
 * Ranks the modules and bindings a file imports: one a bundler erases by
 * `erased`, keyed by glob over its specifier's last segment, an internal one by
 * its entity's ceilings, a binding its effect doc tag invokes at, an external one
 * by the configured and shipped ranks, else at the `packages` fallback, and one
 * nothing resolves at the `project` fallback, as a global no library declares.
 */
export function createEffectRanker({
  program,
  checker,
  entities,
  effects,
  erased,
  tags,
  root,
}: {
  program: Program;
  checker: TypeChecker;
  entities: EntityIndex;
  effects: ResolvedEffects;
  erased: EffectRanks;
  tags: readonly TagDeclaration[];
  root: Directory;
}) {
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
      file.fileName.includes("/node_modules/")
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
      declarations.every((declaration) => {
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
      declaredLevels.set(declaration, readDeclaredLevel(declaration, tags));
    }

    return declaredLevels.get(declaration);
  }

  function rankInternal(file: SourceFile): RankedUnit | undefined {
    const declaring = entities.entityOf(file.fileName);

    if (declaring === undefined) {
      return;
    }

    const relativePath = relativeWithin(
      join(root, declaring.path),
      file.fileName,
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
   * ceilings, else its configured rank, else the `packages` fallback for an
   * external module; the `project` fallback when nothing resolves it.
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
      return rankInternal(file);
    }

    const { level, evaluation } = rankUnit(effects, specifier);

    return evaluation === undefined
      ? undefined
      : rankedModule(specifier, { evaluation, invocation: level });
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
      const ranked = rankInternal(file);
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
   * The rank of invoking, else reading, the member path `path` of the binding
   * `specifier` exports, its export's name first, that `symbol` declares: a read
   * ranks by the longest member path the configured and shipped ranks key that
   * starts it, `undefined` when none does or the binding is internal.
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
    rankAccess,
    rankDeclared,
  };
}
