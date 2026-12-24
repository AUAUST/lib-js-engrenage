import { listGeneratedRules } from "#metalbrain/commands/operations/listGeneratedRules.ts";
import { loadInstructionInputs } from "#metalbrain/commands/operations/loadInstructionInputs.ts";
import {
  fillReferenceBlocks,
  hasPreferredAgents,
  updateInstructionFiles,
  writeGeneratedRules,
} from "#metalbrain/runtimes";
import type { ProjectSource } from "#metalbrain/commands/ports";

/**
 * Stages the instruction files `source`'s project calls for: its generated rules,
 * its installed skills, agents and rules, then their `@reference` blocks. Stages
 * nothing without a preferred agent.
 */
export async function writeInstructionFiles(
  source: ProjectSource,
): Promise<void> {
  if (!hasPreferredAgents(await source.loadAgents())) {
    return;
  }

  const { filesystem, reporter, host } = source;

  const inputs = await loadInstructionInputs(source);

  const generators = (await host.listRuleGenerators?.()) ?? [];

  await writeGeneratedRules({
    filesystem,
    renderer: inputs.renderer,
    generators: generators.map((generator) => {
      return {
        name: generator.name,
        owner: generator.package ?? "the project",
        generate(directory) {
          return generator.generate(directory);
        },
      };
    }),
    async installed() {
      const rules = await listGeneratedRules(source);

      return [...rules.keys()];
    },
  });

  await updateInstructionFiles(inputs);

  await fillReferenceBlocks({
    ...inputs,
    warn(message) {
      reporter.warn(message);
    },
  });
}
