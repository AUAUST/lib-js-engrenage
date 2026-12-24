import { readFile } from "node:fs/promises";

import { loadLazy } from "#foundation/modules";
import {
  createInstructionFile,
  parseInstruction,
  type FragmentRenderer,
  type InstructionRegistry,
} from "#metalbrain/instructions";
import {
  skillFileName,
  skillFrontmatterKeys,
} from "#metalbrain/runtimes/constants";
import { getAgentDefinitions } from "#metalbrain/runtimes/operations/getAgentDefinitions.ts";
import { getSkillDefinitions } from "#metalbrain/runtimes/operations/getSkillDefinitions.ts";
import type { FragmentSources } from "#metalbrain/facts";
import type {
  AgentRuntime,
  RuntimeFrontmatter,
} from "#metalbrain/runtimes/ports";
import type {
  HookRoots,
  InstructionTemplate,
  SkillDefinition,
} from "#metalbrain/runtimes/types";
import type { Workspace } from "#metalbrain/workspace";
import type { Directory } from "#types";

const defaultFrontmatter: Pick<RuntimeFrontmatter, "skill"> = {
  skill({ name, description }) {
    return {
      keys: skillFrontmatterKeys,
      values: { name, description },
    };
  },
};

function renderSkill(
  directory: Directory,
  { skill: getFrontmatter }: Pick<RuntimeFrontmatter, "skill">,
  skill: SkillDefinition,
): readonly InstructionTemplate[] {
  const { name, reference, body } = skill;

  const skillFile = `${directory}/${name}/${skillFileName}`;

  const frontmatter = getFrontmatter(skill);

  return [
    {
      file: skillFile,
      content: createInstructionFile({
        frontmatter: frontmatter.values,
        reference,
        body,
      }),
      reference,
      body,
      frontmatter,
    },
    ...skill.supporting.map((supported) => {
      return {
        file: `${directory}/${name}/${supported.name}`,
        content: createInstructionFile({
          reference: supported.reference,
          body: supported.body,
        }),
        reference: supported.reference,
        body: supported.body,
        skillFile,
      };
    }),
  ];
}

/**
 * The files the runtime of each agent of the workspace installs: those of each
 * active skill, agents sharing its body included, and those of each agent
 * with a body of its own.
 *
 * @throws {Error} The workspace has no agent.
 */
export async function getInstructionTemplates({
  workspace: { agents },
  fragments,
  instructions,
  renderer,
  runtimes,
  roots,
  describeOption,
}: {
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
}) {
  if (agents.length === 0) {
    throw new Error(`Skills need ${describeOption("preferred")}`);
  }

  const definitions = getAgentDefinitions(instructions);

  const skills = await getSkillDefinitions({ instructions });

  const skillReferences = new Set(skills.map(({ reference }) => reference));

  const skillFiles = new Map<string, InstructionTemplate[]>();
  const agentFiles = new Map<string, InstructionTemplate[]>();

  for (const runtime of runtimes) {
    if (!agents.some((name) => name === runtime.name)) {
      continue;
    }

    const frontmatter = runtime.frontmatter === undefined
      ? undefined
      : await loadLazy(runtime.frontmatter);

    const bodies = new Map<string, string>();

    if (runtime.skills !== undefined) {
      for (const skill of await getSkillDefinitions({
        instructions,
        render: {
          renderer,
          skillsDirectory: runtime.skills,
          fragments,
        },
      })) {
        bodies.set(skill.reference, skill.body);

        skillFiles.set(skill.reference, [
          ...(skillFiles.get(skill.reference) ?? []),
          ...renderSkill(
            runtime.skills,
            frontmatter ?? defaultFrontmatter,
            skill,
          ),
        ]);
      }
    }

    if (runtime.agents === undefined || frontmatter === undefined) {
      continue;
    }

    for (const { entry, source, reference } of definitions) {
      const shared = bodies.get(reference);

      if (shared === undefined && skillReferences.has(reference)) {
        continue;
      }

      const body = (
        shared ??
        (await renderer.render(
          parseInstruction(await readFile(source, "utf-8"), source).body,
          source,
        ))
      );

      const settings = frontmatter.agent(entry, roots);

      const [files, key] = shared === undefined
        ? ([agentFiles, entry.name] as const)
        : ([skillFiles, reference] as const);

      files.set(key, [
        ...(files.get(key) ?? []),
        {
          file: `${runtime.agents}/${entry.name}.md`,
          content: createInstructionFile({
            frontmatter: settings.values,
            reference,
            body,
          }),
          reference,
          body,
          frontmatter: settings,
        },
      ]);
    }
  }

  return {
    skills: skills.map((skill) => {
      return { ...skill, files: skillFiles.get(skill.reference) ?? [] };
    }),
    agents: definitions
      .filter(({ entry }) => agentFiles.has(entry.name))
      .map(({ entry, reference }) => {
        return {
          name: entry.name,
          reference,
          files: agentFiles.get(entry.name) ?? [],
        };
      }),
  };
}
