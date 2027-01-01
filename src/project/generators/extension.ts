import { dependencyFileEntry } from "#project/generators/constants";
import type { Extension } from "#project/config";

/**
 * Owns the `generators` config key and the `generators.dependencies` slot; runs
 * the generators first in every gate run but the Git hook's.
 */
export default {
  name: "project/generators",
  owns: {
    slots: {
      "generators.dependencies": { entry: dependencyFileEntry },
    },
    keys: {
      generators: {
        input: "generators",
        async load() {
          const {
            generatorsSection,
          } = await import("#project/generators/config/sections/generatorsSection.ts");

          return generatorsSection;
        },
      },
    },
  },
  contributes: {
    "gate.steps": [
      {
        name: "generators",
        stage: "generate",
        audience: "agents",
        async load() {
          const {
            regenerateChanged,
          } = await import("#project/generators/operations/regenerateChanged.ts");

          return regenerateChanged;
        },
        check: {
          async load() {
            const {
              regenerateAll,
            } = await import("#project/generators/operations/regenerateAll.ts");

            return regenerateAll;
          },
        },
        selects: {
          async load() {
            const {
              selectGeneratorFiles,
            } = await import("#project/generators/operations/selectGeneratorFiles.ts");

            return selectGeneratorFiles;
          },
        },
      },
    ],
  },
} satisfies Extension;
