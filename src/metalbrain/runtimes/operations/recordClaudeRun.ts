import {
  isMissingError,
  readTextFile,
  resolveWithin,
} from "#foundation/filesystem/index.ts";
import { parseJson } from "#foundation/json/index.ts";
import { thoroughnessExtension } from "#metalbrain/runtimes/constants.ts";
import { parseThoroughnessState } from "#metalbrain/runtimes/hooks/index.ts";
import { readClaudeTranscript } from "#metalbrain/runtimes/operations/readClaudeTranscript.ts";
import { writeAgentRun } from "#metalbrain/runtimes/operations/writeAgentRun.ts";
import { summarizeAgentCalls } from "#metalbrain/runtimes/utils/summarizeAgentCalls.ts";
import { summarizeAgentTask } from "#metalbrain/runtimes/utils/summarizeAgentTask.ts";
import type { IssueFinder } from "#metalbrain/runtimes/ports/IssueFinder.ts";
import type { AgentRun } from "#metalbrain/runtimes/types/AgentRun.ts";
import type { AgentRunThoroughness } from "#metalbrain/runtimes/types/AgentRunThoroughness.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

async function readRunThoroughness(
  directory: Directory,
  { session, agent }: Pick<AgentRun, "session" | "agent">,
  warn: ((message: string) => void) | undefined,
): Promise<{ thoroughness?: AgentRunThoroughness }> {
  const path = resolveWithin(
    directory,
    session,
    `${agent}${thoroughnessExtension}`,
  );

  const content = await readTextFile(path);

  if (content === undefined) {
    return {};
  }

  try {
    const {
      level,
      limit,
      warnings,
    } = parseThoroughnessState(parseJson(content, path));

    return {
      thoroughness: {
        level,
        limit,
        warnings,
      },
    };
  } catch (error) {
    warn?.(
      `${path}: recorded the run without its thoroughness: ${error instanceof Error ? error.message : String(error)}`,
    );

    return {};
  }
}

/**
 * Records the run of `run`'s agent from its transcript, with its thoroughness
 * state when its file is valid; `warn` receives why an invalid one was left out.
 */
export async function recordClaudeRun(
  directory: Directory,
  run: Pick<AgentRun, "runtime" | "session" | "agent" | "role">,
  transcript: File,
  {
    findIssue,
    warn,
    ...options
  }: {
    findIssue: IssueFinder;
    warn?: ((message: string) => void) | undefined;
    stopped?: boolean;
  },
): Promise<AgentRun | undefined> {
  // @debt Claude Code fires SubagentStop for agents it never writes a transcript for, which agents is unknown, so a missing transcript is skipped instead of identified
  const read = await readClaudeTranscript(transcript).catch(
    (error: unknown) => {
      if (isMissingError(error)) {
        return;
      }

      throw error;
    },
  );

  return read === undefined
    ? undefined
    : writeAgentRun(
        directory,
        {
          ...run,
          ...summarizeAgentCalls(read),
          ...summarizeAgentTask(run, read, findIssue),
          ...(await readRunThoroughness(directory, run, warn)),
        },
        options,
      );
}
