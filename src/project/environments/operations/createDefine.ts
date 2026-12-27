import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, getOwn } from "@auaust/toolkit/object";

import type {
  ConfigResolver,
  GlobalScope,
  LoadedConfig,
} from "#project/config";
import type { Directory } from "#types";

async function listExpressions(
  config: ConfigResolver,
  excludedScope: GlobalScope,
): Promise<Readonly<Record<string, string>>> {
  const expressions: Record<string, string> = {};

  const define = await config.resolve("define");

  for (const [name, global] of entries(define.values)) {
    if (global.kind === "definition" && global.scope !== excludedScope) {
      expressions[name] = global.expression;
    }
  }

  return expressions;
}

/**
 * Creates the `define` record of a tool config of the scope `config` resolves:
 * the globals each scope of `imported` defines, which code of that scope the
 * tool compiles reads, under the scope's own.
 */
export async function createDefine(
  config: LoadedConfig,
  {
    isTesting,
    imported,
  }: { isTesting: boolean; imported: readonly Directory[] },
): Promise<Record<string, string>> {
  const excludedScope = isTesting ? "build" : "test";

  const own = await listExpressions(config, excludedScope);

  const scoped = await awaitAll(
    map(imported, async (scope) => {
      const resolver = await config.context.scope(scope);

      return [scope, await listExpressions(resolver, excludedScope)] as const;
    }),
  );

  const expressions: Record<string, string> = {};

  const origins: Record<string, Directory> = {};

  for (const [scope, defined] of scoped) {
    for (const [name, expression] of entries(defined)) {
      const origin = getOwn(origins, name);

      if (
        origin != null &&
        expressions[name] !== expression &&
        getOwn(own, name) == null
      ) {
        throw new Error(
          `The ${name} global takes one value per tool config, yet the scopes at ${origin} and ${scope}, both compiled in the scope at ${config.context.scopeDir}, define it differently`,
        );
      }

      expressions[name] = expression;

      origins[name] = scope;
    }
  }

  return { ...expressions, ...own };
}
