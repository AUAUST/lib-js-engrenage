import { writeInstructionFiles } from "#metalbrain/commands/operations/writeInstructionFiles.ts";
import { writeSettings } from "#metalbrain/commands/operations/writeSettings.ts";
import type { ProjectSource } from "#metalbrain/commands/ports";

/**
 * Stages every agent file `source`'s project calls for, neither formatting nor
 * settling them: the step of metalbrain's sync a host calls over its own staged
 * files. Stages nothing without a preferred agent.
 */
export async function writeAgentFiles(
  source: ProjectSource,
  {
    settings = false,
  }: {
    /**
     * Creates Claude Code's settings when they are missing.
     */
    settings?: boolean;
  } = {},
): Promise<void> {
  await writeInstructionFiles(source);

  await writeSettings(source, { create: settings });
}
