import {
  logToolCall,
  parseToolPayload,
  readHookPayload,
  shareReport,
} from "#metalbrain/claude/hooks";
import { resolveMainWorktree } from "#metalbrain/hooks";
import type { HookHost } from "#metalbrain/commands";

export default async function (
  host: HookHost,
  check?: "limitOutput" | "lintEdit",
): Promise<void> {
  if (check !== undefined) {
    const {
      default: hostCheck,
    } = await import("#bin/metalbrain/hook/claude/actions/hostCheck.ts");

    return hostCheck(host, check, "PostToolUse");
  }

  const time = Date.now();

  const payload = parseToolPayload(await readHookPayload());

  const project = process.cwd();

  const root = await resolveMainWorktree(project);

  await Promise.all([
    logToolCall(payload, { root, time }),
    shareReport(payload, project),
  ]);
}
