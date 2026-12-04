import { checkAgents, formatAgentCheck } from "#metalbrain/runtimes/index.ts";
import { getRunContext } from "#nexus/cli/index.ts";
import {
  loadAgentInputs,
  loadInstructionFormatter,
} from "#tools/metalbrain/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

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
