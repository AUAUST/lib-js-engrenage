import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { freeze, record, values } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options";
import { aliasesSchema } from "#project/environments";
import { resolveScopeAliases } from "#project/structure/operations/resolveScopeAliases.ts";
import type { ConfigResolver } from "#project/config";
import type { ResolvedAliases } from "#project/structure/types";

export const aliasScopesSection = declareSection({
  declaration: aliasesSchema,
  async resolve(
    _input,
    config: ConfigResolver,
  ): Promise<Readonly<Record<string, ResolvedAliases>>> {
    const context = await config.resolve("structure.context");

    const { tree } = await context.discover();

    const aliases = await awaitAll(
      map(values(tree.scopes), async (scope) => {
        return [scope.key, await resolveScopeAliases(config, scope)] as const;
      }),
    );

    return freeze(record(aliases));
  },
});
