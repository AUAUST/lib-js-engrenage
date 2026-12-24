import { checkProjectAgents } from "#metalbrain/commands";
import { formatAgentCheck, type AgentCheckFinding } from "#metalbrain/runtimes";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import type { LoadedConfig } from "#project/config";

const levels = {
  "conflicting": "warn",
  "disabled": "warn",
  "unsupported": "warn",
  "configured": "info",
  "runtime-unverified": "info",
} as const satisfies Record<AgentCheckFinding["status"], "warn" | "info">;

/**
 * Checks the preferred agents' integration and reports each finding through the
 * config's reporter, warning on those needing action.
 */
export async function reportAgentChecks(config: LoadedConfig) {
  const findings = await checkProjectAgents(createProjectSource(config));

  const { reporter } = config.context;

  for (const finding of findings) {
    reporter[levels[finding.status]](formatAgentCheck(finding));
  }

  return findings;
}
