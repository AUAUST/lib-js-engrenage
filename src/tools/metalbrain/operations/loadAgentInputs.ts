import { loadWorkspace } from "#metalbrain/commands";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import { hookRoots, syncCommand } from "#tools/metalbrain/constants";
import { getAgentRuntimes } from "#tools/metalbrain/operations/getAgentRuntimes.ts";
import { loadFragmentRenderer } from "#tools/metalbrain/operations/loadFragmentRenderer.ts";
import { loadInstructionRegistry } from "#tools/metalbrain/operations/loadInstructionRegistry.ts";
import { loadMetalbrainFacts } from "#tools/metalbrain/operations/loadMetalbrainFacts.ts";
import type { LoadedConfig } from "#project/config";

/**
 * The inputs metalbrain's rule, skill and agent operations take, read from
 * a loaded config: its workspace, filesystem and `agents` section, fragment
 * sources, instruction registry, fragment renderer, contributed runtimes, the
 * hook roots and the sync command.
 */
export async function loadAgentInputs(config: LoadedConfig) {
  const [
    workspace,
    agents,
    { fragments },
    instructions,
    renderer,
    runtimes,
  ] = await Promise.all([
    loadWorkspace(createProjectSource(config)),
    config.resolve("agents"),
    loadMetalbrainFacts(config),
    loadInstructionRegistry(config),
    loadFragmentRenderer(config),
    getAgentRuntimes(config),
  ]);

  return {
    workspace,
    filesystem: config.context.filesystem,
    agents,
    fragments,
    instructions,
    renderer,
    runtimes,
    roots: hookRoots,
    syncCommand,
  };
}
