import { hookRoots } from "#metalbrain/commands/constants";
import { loadFragmentRenderer } from "#metalbrain/commands/operations/loadFragmentRenderer.ts";
import { loadInstructionRegistry } from "#metalbrain/commands/operations/loadInstructionRegistry.ts";
import { loadMetalbrainFacts } from "#metalbrain/commands/operations/loadMetalbrainFacts.ts";
import { loadWorkspace } from "#metalbrain/commands/operations/loadWorkspace.ts";
import type { ProjectSource } from "#metalbrain/commands/ports";
import type { InstructionInputs } from "#metalbrain/commands/types";

/**
 * What metalbrain's rule, skill and agent operations read of `source`'s project.
 */
export async function loadInstructionInputs(
  source: ProjectSource,
): Promise<InstructionInputs> {
  const [
    workspace,
    agents,
    { fragments },
    instructions,
    renderer,
    runtimes,
  ] = await Promise.all([
    loadWorkspace(source),
    source.loadAgents(),
    loadMetalbrainFacts(source),
    loadInstructionRegistry(source),
    loadFragmentRenderer(source),
    source.loadRuntimes(),
  ]);

  return {
    workspace,
    filesystem: source.filesystem,
    agents,
    fragments,
    instructions,
    renderer,
    runtimes,
    roots: hookRoots,
    syncCommand: source.syncCommand,
    describeOption(name) {
      return source.describeOption(name);
    },
  };
}
