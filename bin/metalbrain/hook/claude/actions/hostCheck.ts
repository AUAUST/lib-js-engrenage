import { text } from "node:stream/consumers";

import { getRunContext } from "@auaust/extendo";
import { dataEntry, lineEntry } from "@auaust/extendo/reports";

import { toHookOutput } from "#metalbrain/claude/hooks";
import { resolveMainWorktree } from "#metalbrain/hooks";
import type { HookEvent } from "#metalbrain/claude";
import type { HostCheck, HostChecks } from "#metalbrain/runtimes";

// @debt engrenage's stop gate and host answers are bound in metalbrain's hook runner, because the gate runs in workflows/gate above tools/metalbrain's adapter; a host the executable binds would keep the runner host-agnostic
async function loadHostCheck(check: keyof HostChecks): Promise<HostCheck> {
  const [{ createClaudeChecks }, { claudeHost }] = await Promise.all([
    import("#metalbrain/claude/checks"),
    import("#tools/metalbrain/adapters/claudeHost.ts"),
  ]);

  const checks = createClaudeChecks(claudeHost, {
    async checkStop(directory, run) {
      const { gateAgentStop } = await import("#workflows/gate");

      return gateAgentStop(directory, run);
    },
  });

  return checks[check];
}

export default async function (
  check: keyof HostChecks,
  event: HookEvent,
): Promise<void> {
  const time = Date.now();

  const payload: unknown = JSON.parse(await text(process.stdin));

  const hostCheck = await loadHostCheck(check);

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
