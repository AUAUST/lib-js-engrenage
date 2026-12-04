import {
  getRunContext,
  type RunContext,
  type RunSlot,
} from "#nexus/cli/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";

const loadedConfig: RunSlot<Promise<LoadedConfig>> = {
  async create(run) {
    const { loadConfig } = await import("#project/config/index.ts");

    const config = await loadConfig(undefined, { reporter: run.reporter });

    if (await config.resolve("debug")) {
      run.enableDebug();
    }

    return config;
  },
};

const validatedConfig: RunSlot<Promise<LoadedConfig>> = {
  async create(run) {
    const config = await run.read(loadedConfig);

    const { validateConfig } = await import("#project/config/index.ts");

    await validateConfig(config);

    return config;
  },
};

/**
 * Loads the config of the project holding the working directory once per run,
 * through the run's own reporter, so every consumer of the run shares one result;
 * enables the run's debug when its `debug` key turns it on. Loads the config
 * modules only once called.
 *
 * @throws When the config fails to load, or, unless `validated` is `false`,
 * when a section is invalid.
 */
export function loadRunConfig({
  validated = true,
  context = getRunContext(),
}: {
  /**
   * Whether to validate every key the configured extensions own first,
   * once per run.
   */
  validated?: boolean;
  /**
   * The run's context, read by default from the run the caller runs within.
   */
  context?: RunContext;
} = {}): Promise<LoadedConfig> {
  return context.run.read(validated ? validatedConfig : loadedConfig);
}
