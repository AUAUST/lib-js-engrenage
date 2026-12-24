import { loadWorkspace } from "#metalbrain/commands";
import { settleWordCaps } from "#metalbrain/instructions";
import { throwViolations } from "#metalbrain/records";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import { wordCapsFile } from "#tools/metalbrain/constants";
import { loadLoadPlans } from "#tools/metalbrain/operations/loadLoadPlans.ts";
import type { LoadedConfig } from "#project/config";

/**
 * Settles the word caps of the project's roles and rules. Does nothing
 * without a load plan.
 *
 * @throws {Error} When a role or rule exceeds its word cap, or a role has none.
 */
export async function checkWordCaps(config: LoadedConfig): Promise<void> {
  const plans = await loadLoadPlans(config);

  if (plans.size === 0) {
    return;
  }

  throwViolations(
    `Roles and rules over their word caps in ${wordCapsFile}:`,
    await settleWordCaps(await loadWorkspace(createProjectSource(config)), [
      ...plans.values(),
    ]),
  );
}
