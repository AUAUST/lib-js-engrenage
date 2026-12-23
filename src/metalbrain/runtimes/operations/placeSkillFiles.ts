import { posix } from "node:path";

import {
  isOrphanedReference,
  isSkillFileReference,
  isSupportingReference,
  listReferences,
  removeFileBlocks,
  type InstructionRegistry,
} from "#metalbrain/instructions";
import {
  instructionDirectories,
  metalbrain,
} from "#metalbrain/instructions/constants";
import { skillFileName } from "#metalbrain/runtimes/constants";
import { getAgentDefinitions } from "#metalbrain/runtimes/operations/getAgentDefinitions.ts";
import { getSkillDefinitions } from "#metalbrain/runtimes/operations/getSkillDefinitions.ts";
import type { FragmentSources } from "#metalbrain/facts";
import type { Filesystem } from "#metalbrain/files";
import type { AgentRuntime } from "#metalbrain/runtimes/ports";
import type { SkillDefinition } from "#metalbrain/runtimes/types";
import type { Workspace } from "#metalbrain/workspace";
import type { Directory } from "#types";

const placedKinds = ["skill", "agent"] as const;

async function removeSupportingFiles(
  filesystem: Filesystem,
  directory: Directory,
  isRemoved: (reference: string) => boolean,
) {
  for (const file of await filesystem.glob(`${directory}/*.md`)) {
    if (posix.basename(file) !== skillFileName) {
      await removeFileBlocks(filesystem, file, isRemoved);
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

  await removeFileBlocks(
    filesystem,
    `${directory}/${skillFileName}`,
    (found) => found === reference,
  );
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
 * Places the skill directories and agent files of each workspace agent's runtime
 * under the current names of the entries whose reference they hold, and removes
 * the blocks of those no longer shipped, inactive or of an unlisted package; a
 * file goes whole when no other text remains.
 */
export async function placeSkillFiles(config: {
  workspace: Workspace;
  fragments: FragmentSources;
  instructions: InstructionRegistry;
  runtimes: readonly AgentRuntime[];
}) {
  const { filesystem, agents: working } = config.workspace;

  const runtimes = config.runtimes.filter(({ name }) => {
    return working.some((agent) => agent === name);
  });

  const definitions = new Map<string, SkillDefinition>();

  for (const definition of await getSkillDefinitions(config)) {
    definitions.set(definition.reference, definition);
  }

  const agents = getAgentDefinitions(config.instructions);

  const { name: metalbrainPackage } = config.fragments.metalbrain;

  function isOrphaned(reference: string) {
    return placedKinds.some((kind) => {
      return isOrphanedReference(reference, kind, config.instructions);
    });
  }

  function findOwned(content: string) {
    return listReferences(content).find((reference) => {
      return (
        definitions.has(reference) ||
        agents.some((agent) => agent.reference === reference) ||
        placedKinds.some((kind) => {
          return reference.startsWith(
            `${metalbrainPackage}/${metalbrain}/${instructionDirectories[kind]}/`,
          );
        })
      );
    });
  }

  for (const { skills: directory } of runtimes) {
    if (directory === undefined) {
      continue;
    }

    for (const file of await filesystem.glob(
      `${directory}/*/${skillFileName}`,
    )) {
      const content = (await filesystem.read(file)) ?? "";
      const from = posix.dirname(file);

      for (const orphan of listReferences(content).filter(isOrphaned)) {
        await removeSkillFiles(filesystem, from, orphan);
      }

      await removeSupportingFiles(filesystem, from, isOrphaned);

      const reference = findOwned(content);

      if (reference === undefined) {
        continue;
      }

      const definition = definitions.get(reference);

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

  for (const { agents: directory, frontmatter } of runtimes) {
    if (directory === undefined || frontmatter === undefined) {
      continue;
    }

    for (const file of await filesystem.glob(`${directory}/*.md`)) {
      await removeFileBlocks(filesystem, file, isOrphaned);

      const content = (await filesystem.read(file)) ?? "";
      const reference = findOwned(content);

      if (reference === undefined) {
        continue;
      }

      const targets = agents
        .filter((agent) => agent.reference === reference)
        .map(({ entry }) => `${directory}/${entry.name}.md`);

      if (targets.includes(file)) {
        continue;
      }

      let isMoved = false;

      for (const target of targets) {
        if (await filesystem.exists(target)) {
          continue;
        }

        await filesystem.write(target, content);

        isMoved = true;
      }

      await (isMoved
        ? filesystem.remove(file)
        : removeFileBlocks(filesystem, file, (found) => found === reference));
    }
  }
}
