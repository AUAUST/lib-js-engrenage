import { getRunContext } from "@auaust/extendo";

import { formatAgentCheck } from "#metalbrain/runtimes";
import type { CommandHost } from "#metalbrain/commands";

export default async function (host: CommandHost): Promise<void> {
  const { reporter } = getRunContext();

  const project = await host.loadProject();

  const findings = await project.checkAgents();

  for (const finding of findings) {
    reporter.log(formatAgentCheck(finding));
  }

  if (
    findings.some(({ status }) => {
      return (
        status === "conflicting" ||
        status === "disabled" ||
        status === "unsupported"
      );
    })
  ) {
    process.exitCode = 1;
  }
}
