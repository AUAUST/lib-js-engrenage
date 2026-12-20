import {
  isMissingError,
  readTextFile,
  resolveWithin,
} from "#foundation/filesystem";
import { parseJson } from "#foundation/json";
import { describeThrown } from "#foundation/thrown";
import { thoroughnessExtension } from "#metalbrain/runtimes/constants";
import { parseThoroughnessState } from "#metalbrain/runtimes/hooks";
import { readClaudeTranscript } from "#metalbrain/runtimes/operations/readClaudeTranscript.ts";
import { writeAgentRun } from "#metalbrain/runtimes/operations/writeAgentRun.ts";
import { summarizeAgentCalls } from "#metalbrain/runtimes/utils/summarizeAgentCalls.ts";
import { summarizeAgentTask } from "#metalbrain/runtimes/utils/summarizeAgentTask.ts";
import type { IssueParser } from "#metalbrain/runtimes/ports";
import type {
  AgentRun,
  AgentRunThoroughness,
} from "#metalbrain/runtimes/types";
import type { Directory, File } from "#types";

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
      notice,
      notices,
      warnings,
    } = parseThoroughnessState(parseJson(content, path));

    return {
      thoroughness: {
        level,
        limit,
        ...(notice === undefined ? {} : { notice }),
        notices,
        warnings,
      },
    };
  } catch (error) {
    warn?.(
      `${path}: recorded the run without its thoroughness: ${describeThrown(error)}`,
    );

    return {};
  }
}

/**
 * Records the run of `run`'s agent from its transcript, with its thoroughness
 * state when its file is valid and the issues it can locate; `warn` receives
 * why any was left out.
 */
export async function recordClaudeRun(
  directory: Directory,
  run: Pick<AgentRun, "runtime" | "session" | "agent" | "role">,
  transcript: File,
  {
    parseIssue,
    warn,
    ...options
  }: {
    parseIssue: IssueParser;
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

  async function parseKnownIssue(value: string) {
    try {
      return await parseIssue(value);
    } catch (error) {
      warn?.(
        `${transcript}: recorded the run without its issue \`${value}\`: ${describeThrown(error)}`,
      );
    }
  }

  return read === undefined
    ? undefined
    : writeAgentRun(
        directory,
        {
          ...run,
          ...summarizeAgentCalls(read),
          ...(await summarizeAgentTask(run, read, parseKnownIssue)),
          ...(await readRunThoroughness(directory, run, warn)),
        },
        options,
      );
}
