import {
  parseToolPayload,
  readHookPayload,
  recordCallStart,
} from "#metalbrain/claude/hooks";
import { resolveMainWorktree } from "#metalbrain/hooks";
import type { HookHost } from "#metalbrain/commands";

export default async function (
  host: HookHost,
  check?: "guardToolUse",
): Promise<void> {
  if (check !== undefined) {
    const {
      default: hostCheck,
    } = await import("#bin/metalbrain/hook/claude/actions/hostCheck.ts");

    return hostCheck(host, check, "PreToolUse");
  }

  const time = Date.now();

  const payload = parseToolPayload(await readHookPayload());

  await recordCallStart(payload, {
    root: await resolveMainWorktree(process.cwd()),
    time,
  });
}
