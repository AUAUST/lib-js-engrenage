import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { flatMap } from "@auaust/toolkit/iterable";
import { freeze } from "@auaust/toolkit/object";

import { listNamespaces } from "#batiment/scopes";
import { resolveNamespaceGrants, type ImportGrants } from "#batiment/structure";
import { declareSection } from "#foundation/options";
import type { ConfigResolver } from "#project/config";

export const importGrantsSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<ImportGrants> {
    const [traits, groups, tree] = await awaitAll([
      config.resolve("traits"),
      config.resolve("workspaces"),
      config.resolve("scopes"),
    ]);

    return freeze({
      published: traits.published,
      ...resolveNamespaceGrants(traits.published, listNamespaces(tree)),
      scopes: new Map(
        flatMap(groups, (group) => {
          return map(group.workspaces, ({ dir, dependencies }) => {
            return [dir, dependencies] as const;
          });
        }),
      ),
    });
  },
});
