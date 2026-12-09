import type { Extension } from "#project/config";

/**
 * Owns the `debug` config key, read from the `debug` input.
 */
export default {
  name: "workflows/cli",
  owns: {
    keys: {
      debug: {
        scope: "project",
        input: "debug",
        async load() {
          const {
            debugSection,
          } = await import("#workflows/cli/config/sections/debugSection.ts");

          return debugSection;
        },
      },
    },
  },
} satisfies Extension;
