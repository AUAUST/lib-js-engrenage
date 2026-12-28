import type { SourceCode } from "eslint";

import { flatMap, join, some } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

import {
  rankGlobal,
  type EffectGlobals,
  type ResolvedEffects,
} from "#batiment/effects";
import {
  ecmascriptGlobals,
  globalObject,
  typeNodeTypes,
} from "#batiment/typescript/effects/constants";
import { accessOf } from "#batiment/typescript/effects/utils/accessOf.ts";
import type {
  PendingCharge,
  SyntaxNode,
} from "#batiment/typescript/effects/types";

/**
 * Collects `import.meta` uses `meta` gets; `charge` passes to `append` each
 * global use's charge, via `globalThis` too: a ranked path's rank once invoked
 * or read callable, hinted `pass`, else its member's.
 */
export function createGlobalCharger({
  sourceCode,
  effects,
  globals,
  aliases,
  isCallableAt,
  rankUnranked,
  invoke,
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
  /**
   * Receives each invocation of a global, by its member path.
   */
  invoke(site: SyntaxNode, path: string): void;
  append(runner: SyntaxNode | undefined, pending: PendingCharge): void;
}) {
  const hosts = new Set([globalObject, ...aliases]);
  const sources = [effects.globals, ...globals, ecmascriptGlobals];
  const roots: SyntaxNode[] = [];

  function chargeGlobal(root: SyntaxNode, name: string) {
    const ancestors = sourceCode.getAncestors(root);

    if (some(ancestors, ({ type }) => typeNodeTypes.has(type))) {
      return;
    }

    const access = accessOf(ancestors, root);

    if (access === undefined) {
      return;
    }

    const written = [...split(name, "."), ...access.members];

    let path = written;

    while (path.length > 1 && hosts.has(path[0] ?? "")) {
      path = path.slice(1);
    }

    if (access.invoked) {
      invoke(access.site, join(path, "."));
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
        binding: join(written, "."),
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
      ...flatMap(scope.variables, ({ defs, references: used }) => {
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
