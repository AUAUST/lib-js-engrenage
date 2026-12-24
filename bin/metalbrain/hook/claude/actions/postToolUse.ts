import { text } from "node:stream/consumers";

import {
  logToolCall,
  parseToolPayload,
  shareReport,
} from "#metalbrain/claude/hooks";
import { resolveMainWorktree } from "#metalbrain/hooks";

export default async function (
  check?: "limitOutput" | "lintEdit",
): Promise<void> {
  if (check !== undefined) {
    const {
      default: hostCheck,
    } = await import("#bin/metalbrain/hook/claude/actions/hostCheck.ts");

    return hostCheck(check, "PostToolUse");
  }

  const time = Date.now();

  const payload = parseToolPayload(JSON.parse(await text(process.stdin)));

  const project = process.cwd();

  const root = await resolveMainWorktree(project);

  await Promise.all([
    logToolCall(payload, { root, time }),
    shareReport(payload, project),
  ]);
}
