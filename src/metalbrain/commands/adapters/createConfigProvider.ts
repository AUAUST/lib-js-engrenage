import { cacheAsync } from "@auaust/toolkit/function";
import type { Reporter } from "@auaust/extendo/reports";

import { resolveHookDirectory } from "#metalbrain/hooks";
import type { ProjectSource, SourceProvider } from "#metalbrain/commands/ports";
import type { MetalbrainConfig } from "#metalbrain/config";
import type { Directory, File } from "#types";

/**
 * Finds the projects metalbrain's own config states, each reporting through what
 * `getReporter` answers, and leaves a directory without one to the provider
 * `loadFallback` answers.
 */
export function createConfigProvider({
  loadFallback,
  getReporter,
}: {
  /**
   * Loads what finds the projects without metalbrain's own config, called
   * only for one of them.
   */
  loadFallback(): Promise<SourceProvider>;
  /**
   * Where the projects found report, unless a caller names another place.
   */
  getReporter(): Reporter;
}): SourceProvider {
  const configs = new Map<File, MetalbrainConfig>();

  async function findConfig(
    directory: Directory,
  ): Promise<MetalbrainConfig | undefined> {
    const { loadConfig } = await import("#metalbrain/config");

    const loaded = await loadConfig(directory, { reporter: getReporter() });

    if (loaded === undefined) {
      return;
    }

    const config = configs.get(loaded.file) ?? loaded;

    configs.set(loaded.file, config);

    return config;
  }

  async function buildSource(
    config: MetalbrainConfig,
    reporter = getReporter(),
  ): Promise<ProjectSource> {
    await config.validate();

    const [{ createConfigSource }, host] = await Promise.all([
      import("#metalbrain/commands/adapters/createConfigSource.ts"),
      config.loadHost(),
    ]);

    const source = await createConfigSource(config, {
      host,
      reporter,
    });

    await Promise.all([source.loadAgents(), source.loadContributions()]);

    return source;
  }

  const loadSource = cacheAsync((config: MetalbrainConfig) => {
    return buildSource(config);
  });

  /**
   * The source of a config left unchecked, without its host's answers, whose
   * reading would check them.
   */
  async function loadUnchecked(
    config: MetalbrainConfig,
  ): Promise<ProjectSource> {
    const {
      createConfigSource,
    } = await import("#metalbrain/commands/adapters/createConfigSource.ts");

    return createConfigSource(config, {
      host: {},
      reporter: getReporter(),
    });
  }

  return {
    async load(directory, options = {}) {
      const config = await findConfig(directory ?? process.cwd());

      if (config === undefined) {
        const fallback = await loadFallback();

        return fallback.load(directory, options);
      }

      const { validated = true, reporter } = options;

      const source = await (validated
        ? loadSource(config)
        : loadUnchecked(config));

      return reporter === undefined || reporter === source.reporter
        ? source
        : buildSource(config, reporter);
    },
    async loadGuards(directory) {
      const config = await findConfig(resolveHookDirectory(directory));

      if (config !== undefined) {
        return config.loadHost();
      }

      const fallback = await loadFallback();

      return fallback.loadGuards(directory);
    },
    async readRepository(root) {
      const config = await findConfig(root);

      if (config?.root === root) {
        const { repository } = await config.loadGithub();

        return repository;
      }

      if (config !== undefined) {
        return;
      }

      const fallback = await loadFallback();

      return fallback.readRepository(root);
    },
  };
}
