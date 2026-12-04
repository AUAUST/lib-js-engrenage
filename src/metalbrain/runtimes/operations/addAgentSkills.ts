import { getSkillTemplates } from "#metalbrain/runtimes/operations/getSkillTemplates.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { FragmentSources } from "#metalbrain/facts/index.ts";
import type {
  FragmentRenderer,
  InstructionRegistry,
} from "#metalbrain/instructions/index.ts";
import type { AgentRuntime } from "#metalbrain/runtimes/ports/AgentRuntime.ts";
import type { HookRoots } from "#metalbrain/runtimes/types/HookRoots.ts";
import type { ResolvedAgents } from "#metalbrain/runtimes/types/ResolvedAgents.ts";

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
  const templates = await getSkillTemplates(sources);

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
