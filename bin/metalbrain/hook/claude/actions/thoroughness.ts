import { text } from "node:stream/consumers";

import {
  checkThoroughness,
  isThoroughnessLevel,
  parseToolPayload,
  resolveMainWorktree,
  toHookOutput,
} from "#metalbrain/runtimes/hooks/index.ts";
import { getRunContext } from "#nexus/cli/index.ts";
import { dataEntry, lineEntry } from "#nexus/reports/index.ts";

export default async function ({ level }: { level: string }): Promise<void> {
  if (!isThoroughnessLevel(level)) {
    throw new Error(`Unknown thoroughness level: ${level}`);
  }

  const time = Date.now();

  const payload = parseToolPayload(JSON.parse(await text(process.stdin)));

  const context = await checkThoroughness(level)(payload, {
    root: await resolveMainWorktree(process.cwd()),
    time,
  });

  if (context === undefined) {
    return;
  }

  const output = toHookOutput({ decision: "context", context }, "PreToolUse");

  getRunContext().reporter.log(dataEntry(output, [lineEntry(context)]));
}
