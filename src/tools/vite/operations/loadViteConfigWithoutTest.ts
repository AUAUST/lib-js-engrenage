import { loadConfigFromFile } from "vite";

import { testOptionSkipped } from "#tools/vite/constants.ts";
import type { Config } from "#tools/vite/types/Config.ts";
import type { ConfigEnv } from "#tools/vite/types/ConfigEnv.ts";
import type { Directory } from "#types/Directory.ts";

interface SkippingConfigEnv extends ConfigEnv {
  readonly [testOptionSkipped]: true;
}

/**
 * Loads the Vite config file of `root` with `env`, a config `defineViteConfig`
 * builds leaving out its `test` option, or `undefined` when `root` has none.
 */
export async function loadViteConfigWithoutTest(
  root: Directory,
  env: ConfigEnv,
): Promise<Config | undefined> {
  const skippingEnv: SkippingConfigEnv = {
    ...env,
    [testOptionSkipped]: true,
  };

  // @debt the file loads with Vite's default loader, never the one the run loads its own config with
  const loaded = await loadConfigFromFile(skippingEnv, undefined, root);

  return loaded?.config;
}
