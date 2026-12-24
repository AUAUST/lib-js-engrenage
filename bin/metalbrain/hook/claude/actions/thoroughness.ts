import { text } from "node:stream/consumers";

import { getRunContext } from "@auaust/extendo";
import { dataEntry, lineEntry } from "@auaust/extendo/reports";

import {
  checkThoroughness,
  parseToolPayload,
  toHookOutput,
} from "#metalbrain/claude/hooks";
import { isThoroughnessLevel, resolveMainWorktree } from "#metalbrain/hooks";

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
