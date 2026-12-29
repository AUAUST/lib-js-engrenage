import type { Extension } from "#project/config";

/**
 * Owns the `limits` config key.
 */
export default {
  name: "project/limits",
  owns: {
    keys: {
      limits: {
        scope: "project",
        input: "limits",
        async load() {
          const {
            limitsSection,
          } = await import("#project/limits/config/sections/limitsSection.ts");

          return limitsSection;
        },
      },
    },
  },
} satisfies Extension;
