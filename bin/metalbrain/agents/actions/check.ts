import { getRunContext } from "@auaust/extendo";

import { checkAgents, formatAgentCheck } from "#metalbrain/runtimes";
import { loadRunConfig } from "#tools/extendo";
import { loadAgentInputs, loadInstructionFormatter } from "#tools/metalbrain";

export default async function (): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const findings = await checkAgents({
    ...(await loadAgentInputs(config)),
    format: await loadInstructionFormatter(config),
  });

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
