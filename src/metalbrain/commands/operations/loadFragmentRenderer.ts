import { cache } from "@auaust/toolkit/function";
import { keys } from "@auaust/toolkit/object";

import { loadInstructionRegistry } from "#metalbrain/commands/operations/loadInstructionRegistry.ts";
import { loadMetalbrainFacts } from "#metalbrain/commands/operations/loadMetalbrainFacts.ts";
import { builtInFillers } from "#metalbrain/instructions/constants";
import { createFragmentRenderer } from "#metalbrain/runtimes";
import type { ProjectSource } from "#metalbrain/commands/ports";
import type { FragmentRenderer } from "#metalbrain/instructions";

async function buildRenderer(source: ProjectSource): Promise<FragmentRenderer> {
  const [facts, instructions, fillers = {}] = await Promise.all([
    loadMetalbrainFacts(source),
    loadInstructionRegistry(source),
    source.host.listFillers?.(),
  ]);

  const own = new Set<string>(builtInFillers);

  for (const name of keys(fillers)) {
    if (own.has(name)) {
      throw new Error(
        `Directive "@${name}" is metalbrain's own: its host cannot fill it`,
      );
    }
  }

  return createFragmentRenderer({
    facts,
    instructions,
    fillers: { ...fillers },
    filesystem: source.filesystem,
  });
}

/**
 * The renderer of the instruction fragments of `source`'s project, built once
 * per source, its host's directives filled beside metalbrain's own.
 *
 * @throws {Error} The host fills a directive of metalbrain's own.
 */
export const loadFragmentRenderer = cache(buildRenderer);
