import { getRunContext } from "@auaust/extendo";
import { dataEntry, lineEntry } from "@auaust/extendo/reports";

import { readHookPayload, toHookOutput } from "#metalbrain/claude/hooks";
import { resolveMainWorktree } from "#metalbrain/hooks";
import type { HookEvent } from "#metalbrain/claude";
import type { HookHost } from "#metalbrain/commands";
import type { HostCheck, HostChecks } from "#metalbrain/runtimes";

async function loadHostCheck(
  { loadClaude, stopGate }: HookHost,
  check: keyof HostChecks,
): Promise<HostCheck> {
  const [
    { createClaudeChecks },
    claude,
  ] = await Promise.all([import("#metalbrain/claude/checks"), loadClaude()]);

  return createClaudeChecks(claude, stopGate)[check];
}

export default async function (
  host: HookHost,
  check: keyof HostChecks,
  event: HookEvent,
): Promise<void> {
  const time = Date.now();

  const payload: unknown = await readHookPayload();

  const hostCheck = await loadHostCheck(host, check);

  const verdict = await hostCheck(payload, {
    root: await resolveMainWorktree(process.cwd()),
    time,
  });

  if (verdict === undefined) {
    return;
  }

  getRunContext().reporter.log(
    dataEntry(toHookOutput(verdict, event), [
      lineEntry(
        verdict.decision === "context" ? verdict.context : verdict.reason,
      ),
    ]),
  );
}
