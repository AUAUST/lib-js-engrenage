import { posix } from "node:path";

import { engrenage } from "#constants";
import {
  isSkillFileReference,
  isSupportingReference,
  listReferences,
  type InstructionRegistry,
} from "#metalbrain/instructions";
import { metalbrain } from "#metalbrain/instructions/constants";
import { skillFileName } from "#metalbrain/runtimes/constants";
import { getSkillDefinitions } from "#metalbrain/runtimes/operations/getSkillDefinitions.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { FragmentSources } from "#metalbrain/facts";
import type { AgentRuntime } from "#metalbrain/runtimes/ports";
import type {
  ResolvedAgents,
  SkillDefinition,
} from "#metalbrain/runtimes/types";
import type { Directory } from "#types";

function isEngrenageSkillReference(reference: string): boolean {
  return reference.startsWith(`${engrenage}/${metalbrain}/skills/`);
}

async function removeSupportingFiles(
  filesystem: Filesystem,
  directory: Directory,
  isRemoved: (reference: string) => boolean,
) {
  for (const file of await filesystem.glob(`${directory}/*.md`)) {
    if (posix.basename(file) === skillFileName) {
      continue;
    }

    const references = listReferences((await filesystem.read(file)) ?? "");

    if (references.some(isRemoved)) {
      await filesystem.remove(file);
    }
  }
}

async function removeSkillFiles(
  filesystem: Filesystem,
  directory: Directory,
  reference: string,
) {
  await removeSupportingFiles(filesystem, directory, (found) => {
    return isSkillFileReference(found, reference);
  });

  await filesystem.remove(`${directory}/${skillFileName}`);
}

async function moveSkillDirectory(
  filesystem: Filesystem,
  {
    from,
    to,
    reference,
  }: { from: Directory; to: Directory; reference: string },
) {
  if (await filesystem.isDirectory(to)) {
    return removeSkillFiles(filesystem, from, reference);
  }

  for (const file of await filesystem.list(from)) {
    const content = await filesystem.read(file);

    if (content !== undefined) {
      await filesystem.write(`${to}${file.slice(from.length)}`, content);
    }

    await filesystem.remove(file);
  }
}

/**
 * Places the skill directories and agent files of each preferred runtime under the
 * current name of the skill whose reference they hold, and removes those of skills
 * engrenage no longer ships and the supporting files a skill no longer ships.
 */
export async function placeSkillFiles(config: {
  filesystem: Filesystem;
  agents: ResolvedAgents;
  fragments: FragmentSources;
  instructions: InstructionRegistry;
  runtimes: readonly AgentRuntime[];
}) {
  const { filesystem } = config;

  const preferred = config.agents.preferred ?? [];

  const runtimes = config.runtimes.filter(({ name }) => {
    return preferred.some((agent) => agent === name);
  });

  const definitions = new Map<string, SkillDefinition>();

  for (const definition of await getSkillDefinitions(config)) {
    definitions.set(definition.reference, definition);
  }

  function findOwned(content: string) {
    return listReferences(content).find((reference) => {
      return definitions.has(reference) || isEngrenageSkillReference(reference);
    });
  }

  for (const { skills: directory } of runtimes) {
    if (directory === undefined) {
      continue;
    }

    for (const file of await filesystem.glob(
      `${directory}/*/${skillFileName}`,
    )) {
      const reference = findOwned((await filesystem.read(file)) ?? "");

      if (reference === undefined) {
        continue;
      }

      const definition = definitions.get(reference);
      const from = posix.dirname(file);

      if (definition === undefined) {
        await removeSkillFiles(filesystem, from, reference);

        continue;
      }

      const to = `${directory}/${definition.name}`;

      if (from !== to) {
        await moveSkillDirectory(filesystem, {
          from,
          to,
          reference,
        });
      }

      const shipped = new Set(
        definition.supporting.map((supported) => {
          return supported.reference;
        }),
      );

      await removeSupportingFiles(filesystem, to, (found) => {
        return (
          isSupportingReference(found, definition.reference) &&
          !shipped.has(found)
        );
      });
    }
  }

  // @debt branches on the runtime's name for its agent file pattern and ownership test, so a contributed runtime's agent files are never placed
  for (const { name, agents: directory } of runtimes) {
    if (directory === undefined || name !== "claude") {
      continue;
    }

    for (const file of await filesystem.glob(`${directory}/*.md`)) {
      const content = (await filesystem.read(file)) ?? "";
      const reference = findOwned(content);

      if (reference === undefined) {
        continue;
      }

      const definition = definitions.get(reference);

      const target = definition?.agent === undefined
        ? undefined
        : `${directory}/${definition.agent.name}.md`;

      if (file === target) {
        continue;
      }

      if (target !== undefined && !(await filesystem.exists(target))) {
        await filesystem.write(target, content);
      }

      await filesystem.remove(file);
    }
  }
}
