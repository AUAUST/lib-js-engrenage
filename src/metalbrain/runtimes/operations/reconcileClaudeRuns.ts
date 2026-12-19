import { rm } from "node:fs/promises";

import { resolveWithin } from "#foundation/filesystem";
import { readClaudeAgentMeta } from "#metalbrain/runtimes/operations/readClaudeAgentMeta.ts";
import { readRunningAgents } from "#metalbrain/runtimes/operations/readRunningAgents.ts";
import { recordClaudeRun } from "#metalbrain/runtimes/operations/recordClaudeRun.ts";
import { resolveAgentRunFile } from "#metalbrain/runtimes/utils/resolveAgentRunFile.ts";
import type { IssueParser } from "#metalbrain/runtimes/ports";
import type { Directory } from "#types";

/**
 * Records the runs of the given sessions whose marker remains though Claude Code
 * marks them finished, as runs ended without a stop event; `warn` receives each
 * problem `recordClaudeRun` records a run despite.
 */
export async function reconcileClaudeRuns(
  directory: Directory,
  sessions: readonly string[],
  {
    parseIssue,
    warn,
  }: {
    parseIssue: IssueParser;
    warn?: ((message: string) => void) | undefined;
  },
): Promise<void> {
  for (const session of sessions) {
    const markers = await readRunningAgents(resolveWithin(directory, session));

    for (const { agent, role, transcript } of markers) {
      const meta = await readClaudeAgentMeta(transcript);

      if (meta?.finished !== true) {
        continue;
      }

      await recordClaudeRun(
        directory,
        {
          runtime: "claude",
          session,
          agent,
          role,
        },
        transcript,
        {
          parseIssue,
          warn,
          stopped: false,
        },
      );

      await rm(resolveAgentRunFile(directory, { session, agent }, "running"), {
        force: true,
      });
    }
  }
}
