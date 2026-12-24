import { getInstructionTemplates } from "#metalbrain/runtimes/operations/getInstructionTemplates.ts";
import type { FragmentSources } from "#metalbrain/facts";
import type {
  FragmentRenderer,
  InstructionRegistry,
} from "#metalbrain/instructions";
import type { AgentRuntime } from "#metalbrain/runtimes/ports";
import type { HookRoots } from "#metalbrain/runtimes/types";
import type { Workspace } from "#metalbrain/workspace";

/**
 * Writes the files of the named skills the project lacks.
 *
 * @throws {Error} A name is unknown.
 */
export async function addAgentSkills(
  sources: {
    workspace: Workspace;
    fragments: FragmentSources;
    instructions: InstructionRegistry;
    renderer: FragmentRenderer;
    runtimes: readonly AgentRuntime[];
    roots: HookRoots;
    /**
     * Where the host sets the option `name`, as messages say it.
     */
    describeOption(name: "preferred"): string;
  },
  names: readonly string[],
) {
  const { filesystem } = sources.workspace;

  const { skills: templates } = await getInstructionTemplates(sources);

  for (const name of names) {
    if (!templates.some((template) => template.name === name)) {
      throw new Error(
        `Unknown agent skill "${name}". Available skills: ${templates
          .map((template) => {
            return template.name;
          })
          .join(", ")}`,
      );
    }
  }

  for (const template of templates) {
    if (!names.includes(template.name)) {
      continue;
    }

    for (const { file, content } of template.files) {
      if (!(await filesystem.exists(file))) {
        await filesystem.write(file, content);
      }
    }
  }
}
