import { presetEntry } from "#project/presets/constants";
import type { Extension } from "#project/config";

/**
 * Owns the `preset`, `traits` and `traits.adjustments` keys and the `presets`
 * slot, which takes one active preset, and contributes the `library` preset with
 * the `published` trait, preferring tsdown as build tool, and the `app` preset,
 * preferring Vite and defaulting the src environment's globals to the browser's.
 */
export default {
  name: "project/presets",
  owns: {
    slots: {
      presets: { cardinality: "one", entry: presetEntry },
    },
    keys: {
      "preset": {
        input: "preset",
        async load() {
          const {
            presetSection,
          } = await import("#project/presets/config/sections/presetSection.ts");

          return presetSection;
        },
      },
      "traits": {
        async load() {
          const {
            traitsSection,
          } = await import("#project/presets/config/sections/traitsSection.ts");

          return traitsSection;
        },
      },
      "traits.adjustments": {
        input: "traits",
        async load() {
          const {
            traitAdjustmentsSection,
          } = await import("#project/presets/config/sections/traitAdjustmentsSection.ts");

          return traitAdjustmentsSection;
        },
      },
    },
  },
  contributes: {
    presets: [
      {
        name: "library",
        traits: ["published"],
        prefers: { "build.tools": "tsdown" },
      },
      {
        name: "app",
        traits: [],
        prefers: { "build.tools": "vite" },
        load() {
          return Promise.resolve({
            environments: {
              src: {
                execution: { globals: "browser" },
              },
            },
          });
        },
      },
    ],
  },
} satisfies Extension;

declare global {
  namespace Engrenage {
    interface Presets {
      library: true;
      app: true;
    }
  }
}
