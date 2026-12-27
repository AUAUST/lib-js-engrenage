import { filter, join, map } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import { namespaceKindsSchema } from "#batiment/scopes";
import { declareSection } from "#foundation/options";
import type { ConfigResolver } from "#project/config";

export const namespaceKindOverridesSection = declareSection({
  declaration: namespaceKindsSchema,
  resolve(_input, config: ConfigResolver, reading) {
    const overrides = reading.resolve(undefined);

    const names = new Set(
      map(
        config.context.registry.registered("namespaceKinds"),
        ({ entry }) => entry.name,
      ),
    );

    const unknown = filter(keys(overrides), (name) => !names.has(name));

    if (unknown.length > 0) {
      throw new Error(
        `The namespaceKinds config names ${join(unknown, ", ")}, which no contributed namespace kind takes`,
      );
    }

    return overrides;
  },
});
