import { isNotString, iterable } from "@auaust/toolkit";
import { assemble, filter, flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { loadLazy } from "#foundation/modules";
import { fixedOptions } from "#tools/prettier/constants";
import { createLayoutPlugin } from "#tools/prettier/plugins/createLayoutPlugin.ts";
import { createPrinterPlugin } from "#tools/prettier/plugins/createPrinterPlugin.ts";
import { createStylesheetPlugin } from "#tools/prettier/plugins/createStylesheetPlugin.ts";
import { mapConventions } from "#tools/prettier/utils/mapConventions.ts";
import type { LoadedConfig } from "#project/config";
import type { PrettierPlugin } from "#tools/prettier/ports";
import type { Config, Plugin } from "#tools/prettier/types";

import * as layoutConventions from "#tools/prettier/conventions/layout";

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
 * Builds the Prettier config of a loaded config: engrenage's fixed options, then
 * the formatting conventions, then `options`. Plugins of `options` come first,
 * then contributed plugins, then engrenage's layout, printer and stylesheet
 * plugins; contributed overrides precede those of `options`.
 */
export async function createPrettierConfig(
  config: LoadedConfig,
  options: Config = {},
): Promise<Config> {
  const [conventions, docs, contributions] = await awaitAll([
    config.resolve("format"),
    config.resolve("docs"),
    config.context.registry.contributions("prettier.plugins", config),
  ]);

  const entries = map(contributions, ({ entry }) => entry);

  const contributed = await awaitAll(iterable.map(entries, loadLazy));

  const plugins = assemble(options.plugins, contributed);

  // @debt plugins named by a string or URL are loaded by Prettier, so the layout plugin cannot wrap their parsers nor the printer plugin chain their `estree` printer nor the stylesheet plugin their `postcss` one, and all shadow them with Prettier's own
  const loaded = filter(plugins, (plugin): plugin is Plugin => {
    return isNotString(plugin) && !(plugin instanceof URL);
  });

  return {
    ...fixedOptions,
    ...mapConventions(conventions),
    ...options,
    plugins: [
      ...plugins,
      createLayoutPlugin(loaded, layoutConventions, docs.tags),
      createPrinterPlugin(loaded),
      createStylesheetPlugin(loaded, docs.tags),
    ],
    overrides: assemble(createOverrides(entries), options.overrides),
  };
}
