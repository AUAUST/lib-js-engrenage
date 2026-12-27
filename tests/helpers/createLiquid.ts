import { toPromise } from "@auaust/toolkit/async";

import { createDiscoveredSection } from "#tests/helpers/createDiscoveredSection.ts";
import { createOptionsSection } from "#tests/helpers/createOptionsSection.ts";
import type { Extension } from "#project/config";

/**
 * An extension contributing a `liquid` environment, which owns `owns` too.
 */
export function createLiquid(owns: readonly string[] = []): Extension {
  return {
    name: "fixture/liquid",
    owns: {
      keys: {
        "liquid": {
          load() {
            return toPromise(createDiscoveredSection("liquid"));
          },
        },
        "liquid.options": {
          input: "liquid",
          load() {
            return toPromise(createOptionsSection(["liquid"]));
          },
        },
      },
    },
    contributes: {
      namespaceKinds: [
        {
          name: "liquid",
          level: "described",
          structure: "roles",
          imports: {},
        },
      ],
      environmentPresets: [
        {
          name: "liquid",
        },
      ],
      environments: [
        {
          name: "liquid",
          title: "the Liquid templates",
          owns,
        },
      ],
    },
  };
}
