import { text } from "node:stream/consumers";

import { parseToolPayload, recordCallStart } from "#metalbrain/claude/hooks";
import { resolveMainWorktree } from "#metalbrain/hooks";

export default async function (check?: "guardToolUse"): Promise<void> {
  if (check !== undefined) {
    const {
      default: hostCheck,
    } = await import("#bin/metalbrain/hook/claude/actions/hostCheck.ts");

    return hostCheck(check, "PreToolUse");
  }

  const time = Date.now();

  const payload = parseToolPayload(JSON.parse(await text(process.stdin)));

  await recordCallStart(payload, {
    root: await resolveMainWorktree(process.cwd()),
    time,
  });
}
