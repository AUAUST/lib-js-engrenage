import { createDefiner, type LoadedConfig } from "#project/config";
import { createViteConfigFn, type ConfigEnv } from "#tools/vite";
import { createVitestLayer } from "#tools/vitest/operations/createVitestLayer.ts";
import type { Config, ConfigFn, Options } from "#tools/vitest/types";
import type { Resolvable } from "#types";

/**
 * Returns a Vite config function adding engrenage's Vitest config to the Vite
 * config, then merging `configs` over it in order. `.at(root)` roots both at the
 * project holding `root`, a directory or a file URL such as `import.meta.url`.
 * A watcher restarts when a file the config read changes.
 */
export const defineVitestConfig = createDefiner(defineVitestConfigAt, {
  current: true,
});

function defineVitestConfigAt(
  load: () => Promise<LoadedConfig>,
  options?: Resolvable<Options, [LoadedConfig, ConfigEnv]>,
  ...configs: readonly Resolvable<Config, [LoadedConfig, ConfigEnv]>[]
): ConfigFn {
  return createViteConfigFn(
    load,
    {
      test: createVitestLayer(options),
    },
    ...configs,
  );
}
