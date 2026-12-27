import { map } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import { namespaceKindsSchema } from "#batiment/scopes";
import { declareSection } from "#foundation/options";
import type { ConfigResolver } from "#project/config";

export const namespaceKindOverridesSection = declareSection({
  declaration: namespaceKindsSchema,
  resolve(input, config: ConfigResolver) {
    const overrides = namespaceKindsSchema.resolve(
      input,
      { reporter: config.context.reporter },
      "namespaceKinds",
    );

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
