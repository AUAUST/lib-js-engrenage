import { loadLazy } from "#foundation/modules";
import { loadFragmentRenderer } from "#metalbrain/commands";
import { hasPreferredAgents, writeGeneratedRules } from "#metalbrain/runtimes";
import { listLocationGlobs, type LoadedConfig } from "#project/config";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import type { Directory } from "#types";

export async function syncGeneratedRules(config: LoadedConfig) {
  const { filesystem, registry } = config.context;

  const [agents, resources] = await Promise.all([
    config.resolve("agents"),
    config.resolve("resources"),
  ]);

  if (!hasPreferredAgents(agents)) {
    return;
  }

  const [contributions, renderer] = await Promise.all([
    registry.contributions("agents.rules", config),
    loadFragmentRenderer(createProjectSource(config)),
  ]);

  const located = resources.get("agents.generatedRules");

  await writeGeneratedRules({
    filesystem,
    renderer,
    generators: contributions.map(({ entry, extension }) => {
      return {
        name: entry.name,
        owner: extension.name,
        async generate(directory: Directory) {
          const generate = await loadLazy(entry);

          return generate(config, directory);
        },
      };
    }),
    async installed() {
      return located === undefined
        ? []
        : filesystem.glob(listLocationGlobs(located.location));
    },
  });
}
