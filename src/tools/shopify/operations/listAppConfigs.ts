import { filter, toSorted } from "@auaust/toolkit/array";

import { appConfigGlob } from "#tools/shopify/constants";
import type { LoadedConfig } from "#project/config";
import type { Files } from "#types";

const appConfigPattern = /^shopify\.app(?:\.[-\w]+)?\.toml$/u;

/**
 * The app config files at the scope's root that Shopify CLI recognizes.
 */
export async function listAppConfigs({
  context,
}: Pick<LoadedConfig, "context">): Promise<Files> {
  const files = await context.filesystem.glob(appConfigGlob);

  return toSorted(filter(files, (file) => appConfigPattern.test(file)));
}
