import { copyFile, mkdir } from "node:fs/promises";
import { basename, dirname, join, relative } from "node:path";

import { reportsDirectory } from "#metalbrain/runtimes/hooks/constants";
import { resolveMainWorktree } from "#metalbrain/runtimes/hooks/operations/resolveMainWorktree.ts";
import { isText } from "#metalbrain/runtimes/hooks/utils/isText.ts";
import type { ToolPayload } from "#metalbrain/runtimes/types";
import type { Directory } from "#types";

const writingTools: ReadonlySet<string> = new Set([
  "Edit",
  "MultiEdit",
  "Write",
]);

// @debt a report written through Bash stays in its worktree, as the payload names no file it wrote
/**
 * PostToolUse: copies a report an agent wrote under another worktree's reports
 * directory to the same path under `root`, the session's project directory, as
 * Claude Code refuses an isolated agent any write outside its worktree.
 */
export async function shareReport(
  { tool, input: { file_path: file } }: ToolPayload,
  root: Directory,
): Promise<void> {
  if (!writingTools.has(tool) || !isText(file)) {
    return;
  }

  const [project, directory] = await Promise.all([
    resolveMainWorktree(root),
    resolveMainWorktree(dirname(file)),
  ]);

  const path = relative(project, join(directory, basename(file)));

  const shared = join(root, path);

  if (!path.startsWith(reportsDirectory) || shared === file) {
    return;
  }

  await mkdir(dirname(shared), { recursive: true });

  await copyFile(file, shared);
}
