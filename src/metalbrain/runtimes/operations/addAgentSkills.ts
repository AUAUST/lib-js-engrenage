import { getInstructionTemplates } from "#metalbrain/runtimes/operations/getInstructionTemplates.ts";
import type { FragmentSources } from "#metalbrain/facts";
import type { Filesystem } from "#metalbrain/files";
import type {
  FragmentRenderer,
  InstructionRegistry,
} from "#metalbrain/instructions";
import type { AgentRuntime } from "#metalbrain/runtimes/ports";
import type { HookRoots, ResolvedAgents } from "#metalbrain/runtimes/types";

/**
 * Writes the files of the named skills the project lacks.
 *
 * @throws {Error} A name is unknown.
 */
export async function addAgentSkills(
  {
    filesystem,
    ...sources
  }: {
    filesystem: Filesystem;
    agents: ResolvedAgents;
    fragments: FragmentSources;
    instructions: InstructionRegistry;
    renderer: FragmentRenderer;
    runtimes: readonly AgentRuntime[];
    roots: HookRoots;
  },
  names: readonly string[],
) {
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
