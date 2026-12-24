import { cache } from "@auaust/toolkit/function";

import { loadMetalbrainFacts } from "#metalbrain/commands/operations/loadMetalbrainFacts.ts";
import {
  createInstructionRegistry,
  type InstructionRegistry,
} from "#metalbrain/instructions";
import type { ProjectSource } from "#metalbrain/commands/ports";

async function buildRegistry(
  source: ProjectSource,
): Promise<InstructionRegistry> {
  const [facts, { instructions }] = await Promise.all([
    loadMetalbrainFacts(source),
    source.loadContributions(),
  ]);

  return createInstructionRegistry({ facts, contributions: instructions });
}

/**
 * The instruction registry of `source`'s project, built once per source from
 * metalbrain's built-in entries and those contributed there.
 */
export const loadInstructionRegistry = cache(buildRegistry);
