import { findReadingViolations } from "#metalbrain/instructions";
import { throwViolations } from "#metalbrain/records";
import { hasPreferredAgents } from "#metalbrain/runtimes";
import { isProjectFile } from "#tools/metalbrain/operations/isProjectFile.ts";
import { loadAgentInputs } from "#tools/metalbrain/operations/loadAgentInputs.ts";
import type { LoadedConfig } from "#project/config";

/**
 * Checks the `readings` of the instruction entries whose body the project holds
 * against what their source texts link.
 *
 * @throws {Error} A text links a document or rule its entry's `readings` lacks,
 * `readings` names a document nothing links or an unknown rule, or a rule's
 * `readers` an unknown reader.
 */
export async function checkReadings(config: LoadedConfig): Promise<void> {
  const {
    agents,
    fragments,
    instructions,
    runtimes,
    workspace,
  } = await loadAgentInputs(config);

  if (!hasPreferredAgents(agents)) {
    return;
  }

  throwViolations(
    "Instruction entries misstate what their readers read; value each document and rule in the entry's readings, each reader of a rule in its readers:",
    await findReadingViolations({
      instructions,
      fragments,
      skillDirectories: runtimes.flatMap(({ skills }) => {
        return skills ?? [];
      }),
      async isOwned(source) {
        return isProjectFile(workspace.root, source);
      },
    }),
  );
}
