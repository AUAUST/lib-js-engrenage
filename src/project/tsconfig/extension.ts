import type { Extension, FileLocation } from "#project/config/index.ts";

/**
 * Owns the `typescript`, `typescript.options`, `tsconfig` and `tsconfigPath`
 * config keys and the tsconfig file, whose parts sync targets write, located
 * only when a tsconfig path resolves.
 */
export default {
  name: "project/tsconfig",
  owns: {
    keys: {
      "typescript": {
        async load() {
          const {
            typescriptSection,
          } = await import("#project/tsconfig/config/sections/typescriptSection.ts");

          return typescriptSection;
        },
      },
      "typescript.options": {
        scope: "inherited",
        input: "typescript",
        async load() {
          const {
            typescriptOptionsSection,
          } = await import("#project/tsconfig/config/sections/typescriptOptionsSection.ts");

          return typescriptOptionsSection;
        },
      },
      "tsconfig": {
        async load() {
          const {
            tsconfigSection,
          } = await import("#project/tsconfig/config/sections/tsconfigSection.ts");

          return tsconfigSection;
        },
      },
      "tsconfigPath": {
        async load() {
          const {
            tsconfigPathSection,
          } = await import("#project/tsconfig/config/sections/tsconfigPathSection.ts");

          return tsconfigPathSection;
        },
      },
    },
    files: {
      tsconfig: {
        parts: true,
        async locate(config): Promise<FileLocation | undefined> {
          const file = await config.resolve("tsconfigPath");

          return file === undefined ? undefined : { file };
        },
      },
    },
  },
} satisfies Extension;
