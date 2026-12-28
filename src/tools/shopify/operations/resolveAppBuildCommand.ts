import { find, join } from "@auaust/toolkit/array";

import { listAppConfigs } from "#tools/shopify/operations/listAppConfigs.ts";
import type { LoadedConfig } from "#project/config";

/**
 * Builds the Shopify app of a scope holding an app config, with the one
 * `shopify.appConfig` names or the only one.
 *
 * @throws {Error} `shopify.appConfig` names no app config, or is unset
 * beside several.
 */
export async function resolveAppBuildCommand(
  config: LoadedConfig,
): Promise<string | undefined> {
  const files = await listAppConfigs(config);

  if (files.length === 0) {
    return;
  }

  const { appConfig } = await config.resolve("shopify");

  const file = appConfig === undefined && files.length === 1
    ? files[0]
    : find(files, (candidate) => {
        return (
          candidate === appConfig ||
          candidate === `shopify.app.${appConfig}.toml`
        );
      });

  if (file === undefined) {
    const found = join(files, ", ");

    throw new Error(
      appConfig === undefined
        ? `Set \`shopify.appConfig\` to the app config \`build\` uses; the project holds ${found}`
        : `\`shopify.appConfig\` names no app config: ${appConfig}; the project holds ${found}`,
    );
  }

  return `shopify app build --config ${file}`;
}
