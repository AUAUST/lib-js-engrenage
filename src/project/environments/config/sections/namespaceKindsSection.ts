import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { defined, freeze, getOwn } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options";
import type { NamespaceKind } from "#batiment/scopes";
import type { ConfigResolver } from "#project/config";

export const namespaceKindsSection = declareSection({
  async resolve(
    _input,
    config: ConfigResolver,
  ): Promise<readonly NamespaceKind[]> {
    const [overrides, contributions] = await awaitAll([
      config.resolve("namespaceKinds.overrides"),
      config.context.registry.contributions("namespaceKinds", config),
    ]);

    return freeze(
      map(contributions, ({ entry }) => {
        const { imports, inward } = getOwn(overrides, entry.name) ?? {};

        return freeze({
          ...entry,
          ...(imports === undefined ? {} : { imports: freeze(imports) }),
          ...defined({ inward }),
        });
      }),
    );
  },
});
