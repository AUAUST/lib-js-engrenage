import type { Extension } from "#project/config";

/**
 * Contributes a package script per scripts program, run as `pnpm <name>`.
 */
export default {
  name: "tools/extendo",
  contributes: {
    "package.scripts": [
      {
        stage: "main",
        runner: "engrenage run",
        promise: "pnpm <name>",
        async load() {
          const {
            resolveProgramScripts,
          } = await import("#tools/extendo/operations/resolveProgramScripts.ts");

          return resolveProgramScripts;
        },
      },
    ],
  },
} satisfies Extension;
