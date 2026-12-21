import { createCommandMemory } from "#nexus/cli/factories/createCommandMemory.ts";
import { findRunContext } from "#nexus/cli/operations/findRunContext.ts";
import type { CommandMemory, RunSlot } from "#nexus/cli/types";

const memorySlot: RunSlot<CommandMemory> = { create: createCommandMemory };

/**
 * The memory of the commands the current run reads, or a new one outside any run.
 */
export function readCommandMemory(): CommandMemory {
  return findRunContext()?.run.read(memorySlot) ?? createCommandMemory();
}
