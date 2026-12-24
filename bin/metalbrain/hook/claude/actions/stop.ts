import type { HookHost } from "#metalbrain/commands";

import hostCheck from "#bin/metalbrain/hook/claude/actions/hostCheck.ts";

export default function (host: HookHost, check?: "gateStop"): Promise<void> {
  return hostCheck(host, check ?? "recordRun", "Stop");
}
