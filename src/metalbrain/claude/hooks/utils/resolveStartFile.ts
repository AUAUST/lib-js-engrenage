import { join } from "node:path";

import { startsDirectory } from "#metalbrain/claude/hooks/constants";
import { statsDirectory } from "#metalbrain/hooks/constants";
import type { Directory, File } from "#types";

/**
 * The file holding a tool call's start time, between its PreToolUse and
 * PostToolUse hooks.
 */
export function resolveStartFile(
  root: Directory,
  call: { readonly session: string; readonly toolUse: string },
): File {
  return join(
    root,
    statsDirectory,
    call.session,
    startsDirectory,
    call.toolUse,
  );
}
