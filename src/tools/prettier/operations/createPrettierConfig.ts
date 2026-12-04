import { isString, iterable } from "@auaust/toolkit";
import { filter, flatMap, map } from "@auaust/toolkit/array";

import { loadLazy } from "#foundation/modules/index.ts";
import { fixedOptions } from "#tools/prettier/constants.ts";
import { createLayoutPlugin } from "#tools/prettier/plugins/createLayoutPlugin.ts";
import { createPrinterPlugin } from "#tools/prettier/plugins/createPrinterPlugin.ts";
import { mapConventions } from "#tools/prettier/utils/mapConventions.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { PrettierPlugin } from "#tools/prettier/ports/PrettierPlugin.ts";
import type { Config } from "#tools/prettier/types/Config.ts";
import type { Plugin } from "#tools/prettier/types/Plugin.ts";

import * as layoutConventions from "#tools/prettier/conventions/layout/index.ts";

function createOverrides(
  plugins: readonly PrettierPlugin[],
): NonNullable<Config["overrides"]> {
  return flatMap(plugins, ({ files, options }) => {
    if (files === undefined) {
      return [];
    }

    return options === undefined
      ? [{ files: [...files] }]
      : [{ files: [...files], options }];
  });
}

/**
 * Builds the Prettier config of a loaded config: engrenage's fixed options,
 * then the formatting conventions, then `options`. Plugins of `options` come
 * first, then contributed plugins, then engrenage's layout and printer plugins;
 * contributed overrides precede those of `options`.
 */
export async function createPrettierConfig(
  config: LoadedConfig,
  options: Config = {},
): Promise<Config> {
  const [conventions, docs, contributions] = await Promise.all([
    config.resolve("format"),
    config.resolve("docs"),
    config.context.registry.contributions("prettier.plugins", config),
  ]);

  const entries = map(contributions, ({ entry }) => entry);

  const contributed = await Promise.all(iterable.map(entries, loadLazy));

  const plugins = [...(options.plugins ?? []), ...contributed];

  // @debt plugins named by a string or URL are loaded by Prettier, so the layout plugin cannot wrap their parsers nor the printer plugin chain their `estree` printer, and both shadow them with Prettier's own
  const loaded = filter(plugins, (plugin): plugin is Plugin => {
    return !isString(plugin) && !(plugin instanceof URL);
  });

  return {
    ...fixedOptions,
    ...mapConventions(conventions),
    ...options,
    plugins: [
      ...plugins,
      createLayoutPlugin(loaded, layoutConventions, docs.tags),
      createPrinterPlugin(loaded),
    ],
    overrides: [...createOverrides(entries), ...(options.overrides ?? [])],
  };
}
