import { values } from "@auaust/toolkit/object";

import { attributionRules } from "#metalbrain/instructions/constants";
import { getMissingRuleTemplates } from "#metalbrain/instructions/operations/getMissingRuleTemplates.ts";
import { getRuleTemplates } from "#metalbrain/instructions/operations/getRuleTemplates.ts";
import type { Filesystem } from "#metalbrain/files";
import type { FragmentRenderer } from "#metalbrain/instructions/ports";
import type { InstructionRegistry } from "#metalbrain/instructions/types";

/**
 * Writes the named rule templates the project lacks.
 *
 * @throws {Error} A name is unknown or follows the `attribution` option.
 */
export async function addAgentRules(
  {
    filesystem,
    instructions,
    renderer,
    syncCommand,
    describeOption,
  }: {
    filesystem: Filesystem;
    instructions: InstructionRegistry;
    renderer: FragmentRenderer;
    /**
     * The host's command applying a changed option to the instruction files.
     */
    syncCommand: string;
    /**
     * Where the host sets the option `name`, as messages say it.
     */
    describeOption(name: "attribution"): string;
  },
  names: readonly string[],
) {
  const templates = await getRuleTemplates({ instructions, renderer });

  const owned = new Set<string>(values(attributionRules));

  for (const name of names) {
    if (owned.has(name)) {
      throw new Error(
        `The "${name}" agent rule follows ${describeOption("attribution")}; set that option and run ${syncCommand} instead`,
      );
    }

    if (!templates.some((template) => template.name === name)) {
      throw new Error(
        `Unknown agent rule "${name}". Available rules: ${templates
          .map((template) => {
            return template.name;
          })
          .join(", ")}`,
      );
    }
  }

  const missing = await getMissingRuleTemplates({
    filesystem,
    instructions,
    renderer,
  });

  for (const { name, file, content } of missing) {
    if (names.includes(name)) {
      await filesystem.write(file, content);
    }
  }
}
