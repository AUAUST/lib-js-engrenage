import { getRunContext, type RunContext } from "#nexus/cli/index";
import type { LoadedConfig } from "#project/config/index";

/**
 * Loads the config of the project holding the working directory once per run,
 * through the run's own reporter, so every consumer of the run shares one result;
 * enables the run's debug when its `debug` key turns it on. Loads the config
 * modules only once called.
 *
 * @throws When the config fails to load, or, unless `validated` is `false`,
 * when a section is invalid.
 */
export async function loadRunConfig({
  validated = true,
  context = getRunContext(),
}: {
  /**
   * Whether to validate every key the configured extensions own first, as
   * `loadValidatedConfig` does.
   */
  validated?: boolean;
  /**
   * The run's context, read by default from the run the caller runs within.
   */
  context?: RunContext;
} = {}): Promise<LoadedConfig> {
  const { run } = context;

  const {
    loadConfig,
    loadValidatedConfig,
  } = await import("#project/config/index");

  const load = validated ? loadValidatedConfig : loadConfig;

  const config = await load(undefined, { reporter: run.reporter });

  if (await config.resolve("debug")) {
    run.enableDebug();
  }

  return config;
}
