import { fileURLToPath } from "node:url";

import { defineTsdownConfig } from "#tools/tsdown";

// @debt holds only while nexus and metalbrain are linked: their checkouts bring a second valibot and yaml, whose types no declaration can name; remove with the override in pnpm-workspace.yaml and metalbrain's link, or give linked packages the project's peers in every build
export default defineTsdownConfig.at(import.meta.url)(undefined, {
  dts: {
    compilerOptions: {
      paths: {
        valibot: [
          fileURLToPath(
            new URL("node_modules/valibot/dist/index.d.mts", import.meta.url),
          ),
        ],
        yaml: [
          fileURLToPath(
            new URL("node_modules/yaml/dist/index.d.ts", import.meta.url),
          ),
        ],
      },
    },
  },
});
