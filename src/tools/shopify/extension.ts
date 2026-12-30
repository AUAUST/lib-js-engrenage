import { shopifyCli, typescript } from "#constants";
import { directoryPlaceholder } from "#project/workspaces/constants";
import {
  appConfigGlob,
  appDocsSites,
  extensionsEnvironment,
  extensionsGlob,
  extensionTypesFile,
  extensionTypesGlob,
} from "#tools/shopify/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Active when `@shopify/cli` is installed; owns the `shopify` config key and,
 * where an app config exists, the app's TOML and extension locale files and its
 * `build` script; contributes the site of its docs and the `shopify-app` preset,
 * whose extension workspaces take the `shopify-extensions` environment, not `src`.
 */
export default {
  name: "tools/shopify",
  when: {
    installed: shopifyCli,
  },
  owns: {
    keys: {
      shopify: {
        input: "shopify",
        async load() {
          const {
            shopifySection,
          } = await import("#tools/shopify/config/sections/shopifySection.ts");

          return shopifySection;
        },
      },
    },
    files: {
      "shopify.app": {
        title: "Shopify",
        formatted: false,
        async locate(config): Promise<FileLocation | undefined> {
          const {
            listAppConfigs,
          } = await import("#tools/shopify/operations/listAppConfigs.ts");

          const appConfigs = await listAppConfigs(config);

          if (appConfigs.length === 0) {
            return;
          }

          return {
            globs: [
              appConfigGlob,
              "shopify.web.toml",
              `${extensionsGlob}/shopify.extension.toml`,
              `${extensionsGlob}/locales/**`,
            ],
          };
        },
      },
    },
  },
  contributes: {
    "agents.sites": appDocsSites,
    "package.scripts": [
      {
        script: "build",
        stage: "main",
        async load() {
          const {
            resolveAppBuildCommand,
          } = await import("#tools/shopify/operations/resolveAppBuildCommand.ts");

          return resolveAppBuildCommand;
        },
      },
    ],
    "presets": [
      {
        name: "shopify-app",
        traits: [],
        load() {
          return Promise.resolve({
            workspaces: {
              globs: {
                [extensionsGlob]: {
                  name: directoryPlaceholder,
                  generated: [
                    "dist/**",
                    "generated/**",
                    "schema.graphql",
                    "manifest.json",
                    extensionTypesGlob,
                  ],
                  environments: {
                    src: {
                      dirs: [],
                    },
                    [extensionsEnvironment]: {
                      preset: "src",
                      // @debt the selection repeats `typescript({ tsx: "preact" })` as untyped data, since an extension cannot import the factory, so a wrong option fails only at sync
                      languages: [
                        {
                          name: typescript,
                          options: { tsx: "preact" },
                        },
                      ],
                      execution: {
                        globals: "browser",
                      },
                      bundled: true,
                      dirs: ["src"],
                      tsconfig: {
                        path: "tsconfig.json",
                        types: { append: "@shopify/polaris-types" },
                        include: { append: extensionTypesFile },
                      },
                    },
                  },
                },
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
      "shopify-app": true;
    }
  }
}
