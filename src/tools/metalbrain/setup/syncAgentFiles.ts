import { posix } from "node:path";

import { backlog, backlogRecordIndex } from "#metalbrain/backlog/constants";
import {
  createInstructionFile,
  formatReferenceMarker,
  getRuleReferences,
  getRuleTemplates,
  getSharedFiles,
  isOrphanedReference,
  isSkillFileReference,
  listStaleSkillFiles,
  removeFileBlocks,
  syncFrontmatter,
  type FragmentRenderer,
  type GeneratedFrontmatter,
  type InstructionRegistry,
} from "#metalbrain/instructions";
import {
  agentsFile,
  attributionRules,
  mainSharedDirectory,
  mainSharedFiles,
} from "#metalbrain/instructions/constants";
import { writeRecordIndex } from "#metalbrain/records";
import {
  getInstructionTemplates,
  hasPreferredAgents,
  placeSkillFiles,
  type ResolvedAgents,
} from "#metalbrain/runtimes";
import { skillFileName } from "#metalbrain/runtimes/constants";
import { syncFiles, type FileSync } from "#project/sync";
import { loadAgentInputs } from "#tools/metalbrain/operations/loadAgentInputs.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { FragmentSources } from "#metalbrain/facts";
import type { LoadedConfig } from "#project/config";
import type { File } from "#types";

async function syncAttributionRules(config: {
  filesystem: Filesystem;
  agents: ResolvedAgents;
  instructions: InstructionRegistry;
  renderer: FragmentRenderer;
}) {
  const { attribution } = config.agents;

  if (attribution === undefined) {
    return;
  }

  const wanted = attributionRules[`${attribution}`];
  const unwanted = attributionRules[`${!attribution}`];

  const [
    references,
    templates,
  ] = await Promise.all([getRuleReferences(config), getRuleTemplates(config)]);

  // @debt a project file at the wanted rule's path without its reference silently keeps the rule out; sync could report the conflict
  for (const { name, file, reference, content } of templates) {
    const files = references.get(reference) ?? [];

    if (name === unwanted) {
      for (const found of files) {
        await removeFileBlocks(config.filesystem, found, (block) => {
          return block === reference;
        });
      }
    } else if (
      name === wanted &&
      files.length === 0 &&
      !(await config.filesystem.exists(file))
    ) {
      await config.filesystem.write(file, content);
    }
  }
}

async function removeInactiveBlocks(config: {
  filesystem: Filesystem;
  instructions: InstructionRegistry;
}) {
  const { filesystem, instructions } = config;

  const inactive = new Set(
    instructions
      .filter(({ entry, active }) => {
        return entry.kind === "rule" && !active;
      })
      .map(({ reference }) => reference),
  );

  const references = await getRuleReferences(config);

  for (const file of new Set([...references.values()].flat())) {
    await removeFileBlocks(filesystem, file, (reference) => {
      return (
        inactive.has(reference) ||
        isOrphanedReference(reference, "rule", instructions)
      );
    });
  }

  await removeFileBlocks(filesystem, agentsFile, (reference) => {
    return isOrphanedReference(reference, "section", instructions);
  });
}

async function removeStaleSkillFiles(
  filesystem: Filesystem,
  skillFile: File,
  skill: { reference: string; files: readonly { file: File }[] },
) {
  const installed = await filesystem.read(skillFile);

  if (installed?.includes(formatReferenceMarker(skill.reference)) !== true) {
    return;
  }

  for (const file of await listStaleSkillFiles(filesystem, skillFile, skill)) {
    await removeFileBlocks(filesystem, file, (reference) => {
      return isSkillFileReference(reference, skill.reference);
    });
  }
}

async function installMainSharedFiles(config: {
  filesystem: Filesystem;
  fragments: FragmentSources;
  renderer: FragmentRenderer;
}) {
  const shared = await getSharedFiles(config.fragments);

  for (const name of mainSharedFiles) {
    const found = shared.find((file) => file.name === name);

    if (found === undefined) {
      throw new Error(`No origin ships the main session's shared file ${name}`);
    }

    const file = `${mainSharedDirectory}/${name}`;

    const installed = await config.filesystem.read(file);

    if (
      installed !== undefined &&
      !installed.includes(formatReferenceMarker(found.reference))
    ) {
      continue;
    }

    await config.filesystem.write(
      file,
      createInstructionFile({
        reference: found.reference,
        body: await config.renderer.render(found.body, found.source),
      }),
    );
  }
}

/**
 * Syncs agent files when an agent is preferred: the backlog index, attribution
 * rules, the main session's shared files, generated skill and rule files. The
 * `blocks` target fills their `@reference` blocks.
 */
export async function syncAgentFiles(loaded: LoadedConfig) {
  const { context } = loaded;

  const config = {
    ...(await loadAgentInputs(loaded)),
    reporter: context.reporter,
  };

  if (!hasPreferredAgents(config.agents)) {
    return;
  }

  await placeSkillFiles(config);

  if (await config.filesystem.exists(backlogRecordIndex)) {
    await writeRecordIndex(config.filesystem, backlog);
  }

  await syncAttributionRules(config);

  await removeInactiveBlocks(config);

  await installMainSharedFiles(config);

  // @debt sync cannot tell a deleted extension default rule from one shipped after the project's init, so an upgrading project gets only a hint and installs the new rule by hand
  const generated: FileSync[] = [];

  function generate(
    file: File,
    reference: string,
    frontmatter: GeneratedFrontmatter,
  ) {
    generated.push({
      file,
      update(current, path) {
        if (!current.includes(formatReferenceMarker(reference))) {
          return current;
        }

        return syncFrontmatter(current, frontmatter, path);
      },
    });
  }

  const templates = await getInstructionTemplates(config);

  for (const { files } of templates.agents) {
    for (const { file, content, reference, frontmatter } of files) {
      if (!(await config.filesystem.exists(file))) {
        await config.filesystem.write(file, content);
      } else if (frontmatter !== undefined) {
        generate(file, reference, frontmatter);
      }
    }
  }

  for (const template of templates.skills) {
    const { reference, files: skillFiles } = template;

    for (const { file, content, frontmatter, skillFile } of skillFiles) {
      if (posix.basename(file) === skillFileName) {
        await removeStaleSkillFiles(config.filesystem, file, template);
      }

      if (skillFile !== undefined) {
        const installed = await config.filesystem.read(skillFile);

        if (installed?.includes(formatReferenceMarker(reference)) === true) {
          await config.filesystem.write(file, content);
        }
      } else if (frontmatter === undefined) {
        generated.push({
          file,
          update() {
            return content;
          },
        });
      } else {
        generate(file, reference, frontmatter);
      }
    }
  }

  for (const { file, reference, frontmatter } of await getRuleTemplates(
    config,
  )) {
    generate(file, reference, frontmatter);
  }

  await syncFiles(context, generated);
}
