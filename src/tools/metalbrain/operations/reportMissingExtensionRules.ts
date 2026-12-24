import { includes } from "@auaust/toolkit/array";

import { loadInstructionInputs } from "#metalbrain/commands";
import { getMissingDefaultRules } from "#metalbrain/instructions";
import { hasPreferredAgents } from "#metalbrain/runtimes";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import { addRuleCommand, agentsTarget } from "#tools/metalbrain/constants";
import type { SyncDone } from "#project/sync";

export async function reportMissingExtensionRules({
  config,
  targets,
}: SyncDone): Promise<void> {
  if (
    !includes(targets, agentsTarget) ||
    !hasPreferredAgents(await config.resolve("agents"))
  ) {
    return;
  }

  const missing = await getMissingDefaultRules(
    await loadInstructionInputs(createProjectSource(config)),
  );

  if (missing.length === 0) {
    return;
  }

  const names = missing.map(({ name }) => name).join(", ");

  config.context.reporter.info(
    `Active extensions ship default agent rules this project lacks: ${names}. Consider reviewing them and installing each with ${addRuleCommand} <name>.`,
  );
}
