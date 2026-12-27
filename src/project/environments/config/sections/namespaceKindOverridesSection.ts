import { map } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import { namespaceKindsSchema } from "#batiment/scopes";
import { declareSection } from "#foundation/options";
import type { ConfigResolver } from "#project/config";

export const namespaceKindOverridesSection = declareSection({
  declaration: namespaceKindsSchema,
  resolve(_input, config: ConfigResolver, reading) {
    const overrides = reading.resolve({ reporter: config.context.reporter });

    const names = new Set(
      map(
        config.context.registry.registered("namespaceKinds"),
        ({ entry }) => entry.name,
      ),
    );

    const unknown = keys(overrides).filter((name) => !names.has(name));

    if (unknown.length > 0) {
      throw new Error(
        `The namespaceKinds config names ${unknown.join(", ")}, which no contributed namespace kind takes`,
      );
    }

    return overrides;
  },
});
