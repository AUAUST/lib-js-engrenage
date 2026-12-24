import { rm } from "node:fs/promises";

import { readClaudeAgentMeta } from "#metalbrain/claude/operations/readClaudeAgentMeta.ts";
import { recordClaudeRun } from "#metalbrain/claude/operations/recordClaudeRun.ts";
import { resolveWithin } from "#metalbrain/files";
import {
  formatSkippedFiles,
  readRunningAgents,
  resolveAgentRunFile,
  type IssueParser,
} from "#metalbrain/runtimes";
import type { Directory, File } from "#types";

/**
 * Records the runs of the given sessions whose marker remains though Claude Code
 * marks them finished, as runs ended without a stop event; `warn` receives each
 * problem `recordClaudeRun` records a run despite, and one warning for all the
 * markers it cannot read.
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
  const skipped: { path: File; error: unknown }[] = [];

  for (const session of sessions) {
    const markers = await readRunningAgents(resolveWithin(directory, session), {
      skip(path, error) {
        skipped.push({ path, error });
      },
    });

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

  const warning = formatSkippedFiles("running agent", skipped);

  if (warning !== undefined) {
    warn?.(warning);
  }
}
