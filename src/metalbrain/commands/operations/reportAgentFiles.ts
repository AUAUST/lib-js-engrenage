import { addRuleCommand } from "#metalbrain/commands/constants";
import { checkProjectAgents } from "#metalbrain/commands/operations/checkProjectAgents.ts";
import { loadInstructionInputs } from "#metalbrain/commands/operations/loadInstructionInputs.ts";
import { getMissingDefaultRules } from "#metalbrain/instructions";
import { formatAgentCheck, type AgentCheckFinding } from "#metalbrain/runtimes";
import type { ProjectSource } from "#metalbrain/commands/ports";
import type { AgentFileReport } from "#metalbrain/commands/types";

const levels = {
  "conflicting": "warn",
  "disabled": "warn",
  "unsupported": "warn",
  "configured": "info",
  "runtime-unverified": "info",
} as const satisfies Record<AgentCheckFinding["status"], "warn" | "info">;

async function reportIntegration(source: ProjectSource): Promise<void> {
  const { reporter } = source;

  for (const finding of await checkProjectAgents(source)) {
    reporter[levels[finding.status]](formatAgentCheck(finding));
  }
}

async function reportMissingRules(source: ProjectSource): Promise<void> {
  const missing = await getMissingDefaultRules(
    await loadInstructionInputs(source),
  );

  if (missing.length === 0) {
    return;
  }

  const names = missing.map(({ name }) => name).join(", ");

  source.reporter.info(
    `Active extensions ship default agent rules this project lacks: ${names}. Consider reviewing them and installing each with ${addRuleCommand} <name>.`,
  );
}

async function reportMissingCompass(source: ProjectSource): Promise<void> {
  const { compass } = await source.loadAgents();

  if (compass !== undefined) {
    return;
  }

  source.reporter.info(
    `The project declares no Compass for its agents: set ${source.describeOption("compass")} to a paragraph stating what the project does, drafted with its maintainers.`,
  );
}

const reporters: Readonly<
  Record<AgentFileReport, (source: ProjectSource) => Promise<void>>
> = {
  "integration": reportIntegration,
  "missing-rules": reportMissingRules,
  "missing-compass": reportMissingCompass,
};

/**
 * Reports each of `reports` through `source`'s reporter, warning only on what
 * needs action in the integration of the preferred agents.
 */
export async function reportAgentFiles(
  source: ProjectSource,
  reports: readonly AgentFileReport[],
): Promise<void> {
  for (const report of reports) {
    await reporters[report](source);
  }
}
