import { fileURLToPath } from "node:url";

import { defineTsdownConfig } from "#tools/tsdown";

// @debt holds only while nexus is linked: its checkout brings a second valibot, whose types no declaration can name; remove with the override in pnpm-workspace.yaml, or give linked packages the project's peers in every build
export default defineTsdownConfig.at(import.meta.url)(undefined, {
  dts: {
    compilerOptions: {
      paths: {
        valibot: [
          fileURLToPath(
            new URL("node_modules/valibot/dist/index.d.mts", import.meta.url),
          ),
        ],
      },
    },
  },
});
