import type { Extension } from "#project/config";

/**
 * Contributes a package script per scripts program, run as `pnpm <name>`.
 */
export default {
  name: "tools/nexus",
  contributes: {
    "package.scripts": [
      {
        stage: "main",
        runner: "engrenage run",
        promise: "pnpm <name>",
        async load() {
          const {
            resolveProgramScripts,
          } = await import("#tools/nexus/operations/resolveProgramScripts.ts");

          return resolveProgramScripts;
        },
      },
    ],
  },
} satisfies Extension;
