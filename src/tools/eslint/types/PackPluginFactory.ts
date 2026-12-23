import type { MaybePromise } from "@auaust/toolkit/types";

import type { ConfigResolver } from "#project/config";
import type { PackPlugin } from "#tools/eslint/types/PackPlugin.ts";
import type { Plugin } from "#tools/eslint/types/Plugin.ts";

/**
 * Builds the plugin linting one scope from that scope's config.
 *
 * @experimental
 */
export type PackPluginFactory = (
  config: ConfigResolver,
) => MaybePromise<Plugin | PackPlugin>;
