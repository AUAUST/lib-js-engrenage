import type { SourceCode } from "eslint";

import {
  rankGlobal,
  type EffectGlobals,
  type ResolvedEffects,
} from "#batiment/effects";
import {
  ecmascriptGlobals,
  globalObject,
  typeNodeTypes,
} from "#tools/eslint/effects/constants";
import { accessOf } from "#tools/eslint/effects/utils/accessOf.ts";
import type { PendingCharge, SyntaxNode } from "#tools/eslint/effects/types";

/**
 * Collects the `import.meta` uses `meta` is passed and, once `charge` runs,
 * passes to `append` what each use of a global charges: a ranked static member
 * path, reached directly or through `globalThis`, charges its rank once invoked
 * or read holding a callable, then as a `pass` hint, else its member's rank.
 */
export function createGlobalCharger({
  sourceCode,
  effects,
  globals,
  aliases,
  isCallableAt,
  rankUnranked,
  append,
}: {
  sourceCode: SourceCode;
  effects: ResolvedEffects;
  isCallableAt(node: SyntaxNode): boolean;
  /**
   * Ranks checked after the configured globals and before ECMAScript's.
   */
  globals: readonly EffectGlobals[];
  /**
   * Host names for `globalThis`, through which a global is reached too.
   */
  aliases: readonly string[];
  /**
   * Level charged for the global `name` when no source ranks it.
   */
  rankUnranked(name: string): string | undefined;
  append(runner: SyntaxNode | undefined, pending: PendingCharge): void;
}) {
  const hosts = new Set([globalObject, ...aliases]);
  const sources = [effects.globals, ...globals, ecmascriptGlobals];
  const roots: SyntaxNode[] = [];

  function chargeGlobal(root: SyntaxNode, name: string) {
    const ancestors = sourceCode.getAncestors(root);

    if (ancestors.some(({ type }) => typeNodeTypes.has(type))) {
      return;
    }

    const access = accessOf(ancestors, root);

    if (access === undefined) {
      return;
    }

    const written = [...name.split("."), ...access.members];

    let path = written;

    while (path.length > 1 && hosts.has(path[0] ?? "")) {
      path = path.slice(1);
    }

    const ranked = rankGlobal(effects, sources, path);
    const [global = name] = path;

    // @debt callability comes from the type at the read site, so a read through a ranked method (`Date.now.length`) charges the method's rank, and a member the checker types `any` reads as state
    const passed = (
      ranked !== undefined && !access.invoked && isCallableAt(access.site)
    );

    const level = ranked === undefined
      ? root.type === "Identifier"
        ? rankUnranked(global)
        : undefined
      : access.invoked || passed
        ? ranked.level
        : ranked.member;

    if (level !== undefined) {
      append(access.runner, {
        node: access.site,
        operation: access.invoked || passed ? "invoke" : "read",
        sideEffect: false,
        hint: passed ? "pass" : undefined,
        binding: written.join("."),
        unit: `the global \`${global}\``,
        target: { evaluation: effects.levels[0], invocation: level },
      });
    }
  }

  function meta(property: SyntaxNode) {
    if (
      property.type === "MetaProperty" &&
      property.meta.name === "import" &&
      property.property.name === "meta"
    ) {
      roots.push(property);
    }
  }

  function charge() {
    const scope = sourceCode.scopeManager?.globalScope;

    if (scope == null) {
      return;
    }

    const references = [
      ...scope.through,
      ...scope.variables.flatMap(({ defs, references: used }) => {
        return defs.length === 0 ? used : [];
      }),
    ];

    for (const { identifier } of references) {
      if (identifier.type === "Identifier") {
        chargeGlobal(identifier, identifier.name);
      }
    }

    for (const root of roots) {
      chargeGlobal(root, "import.meta");
    }
  }

  return {
    meta,
    charge,
  };
}
