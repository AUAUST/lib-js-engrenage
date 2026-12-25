import { includes } from "@auaust/toolkit/array";

import { agentFileParts } from "#metalbrain/commands/constants";
import { writeInstructionFiles } from "#metalbrain/commands/operations/writeInstructionFiles.ts";
import { writeSettings } from "#metalbrain/commands/operations/writeSettings.ts";
import type { ProjectSource } from "#metalbrain/commands/ports";
import type { AgentFilePart } from "#metalbrain/commands/types";

/**
 * Stages the agent files `source`'s project calls for, neither formatting nor
 * settling them: the step of metalbrain's sync a host calls over its own staged
 * files. Stages nothing without a preferred agent.
 */
export async function writeAgentFiles(
  source: ProjectSource,
  {
    parts = agentFileParts,
    settings = false,
  }: {
    /**
     * The parts to write, all by default.
     */
    parts?: readonly AgentFilePart[];
    /**
     * Creates Claude Code's settings when they are missing.
     */
    settings?: boolean;
  } = {},
): Promise<void> {
  await writeInstructionFiles(source, parts);

  if (includes(parts, "settings")) {
    await writeSettings(source, { create: settings });
  }
}
