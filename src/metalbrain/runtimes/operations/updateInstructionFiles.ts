import { posix, resolve } from "node:path";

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
  rulesDirectory,
} from "#metalbrain/instructions/constants";
import { writeRecordIndex } from "#metalbrain/records";
import { skillFileName } from "#metalbrain/runtimes/constants";
import { getInstructionTemplates } from "#metalbrain/runtimes/operations/getInstructionTemplates.ts";
import { placeSkillFiles } from "#metalbrain/runtimes/operations/placeSkillFiles.ts";
import type { FragmentSources } from "#metalbrain/facts";
import type { Filesystem } from "#metalbrain/files";
import type { AgentRuntime } from "#metalbrain/runtimes/ports";
import type { HookRoots } from "#metalbrain/runtimes/types";
import type { Workspace } from "#metalbrain/workspace";
import type { File } from "#types";

async function syncAttributionRules(
  config: {
    filesystem: Filesystem;
    instructions: InstructionRegistry;
    renderer: FragmentRenderer;
  },
  attribution: boolean | undefined,
) {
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

  for (const file of await filesystem.glob(`${rulesDirectory}/**/*.md`)) {
    await removeFileBlocks(filesystem, file, (reference) => {
      return (
        inactive.has(reference) || isOrphanedReference(reference, instructions)
      );
    });
  }

  await removeFileBlocks(filesystem, agentsFile, (reference) => {
    return isOrphanedReference(reference, instructions);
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
 * Updates the instruction files of a workspace whose agents it lists: the backlog
 * index, attribution rules, the main session's shared files, generated skill and
 * agent files and the frontmatter of the rules. Their `@reference` blocks are
 * filled by `createReferenceFiller`.
 */
export async function updateInstructionFiles(config: {
  workspace: Workspace;
  agents: { readonly attribution: boolean | undefined };
  fragments: FragmentSources;
  instructions: InstructionRegistry;
  renderer: FragmentRenderer;
  runtimes: readonly AgentRuntime[];
  roots: HookRoots;
  /**
   * Where the host sets the option `name`, as messages say it.
   */
  describeOption(name: "preferred"): string;
}): Promise<void> {
  const { root, filesystem } = config.workspace;

  await placeSkillFiles(config);

  if (await filesystem.exists(backlogRecordIndex)) {
    await writeRecordIndex(filesystem, backlog);
  }

  await syncAttributionRules(
    { filesystem, ...config },
    config.agents.attribution,
  );

  await removeInactiveBlocks({ filesystem, ...config });

  await installMainSharedFiles({ filesystem, ...config });

  // @debt sync cannot tell a deleted extension default rule from one shipped after the project's init, so an upgrading project gets only a hint and installs the new rule by hand
  const generated: {
    readonly file: File;
    update(current: string): string;
  }[] = [];

  function generate(
    file: File,
    reference: string,
    frontmatter: GeneratedFrontmatter,
  ) {
    generated.push({
      file,
      update(current) {
        if (!current.includes(formatReferenceMarker(reference))) {
          return current;
        }

        return syncFrontmatter(current, frontmatter, resolve(root, file));
      },
    });
  }

  const templates = await getInstructionTemplates(config);

  for (const { files } of templates.agents) {
    for (const { file, content, reference, frontmatter } of files) {
      if (!(await filesystem.exists(file))) {
        await filesystem.write(file, content);
      } else if (frontmatter !== undefined) {
        generate(file, reference, frontmatter);
      }
    }
  }

  for (const template of templates.skills) {
    const { reference, files: skillFiles } = template;

    for (const { file, content, frontmatter, skillFile } of skillFiles) {
      if (posix.basename(file) === skillFileName) {
        await removeStaleSkillFiles(filesystem, file, template);
      }

      if (skillFile !== undefined) {
        const installed = await filesystem.read(skillFile);

        if (installed?.includes(formatReferenceMarker(reference)) === true) {
          await filesystem.write(file, content);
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

  for (const { file, update } of generated) {
    const current = await filesystem.read(file);

    if (current !== undefined) {
      await filesystem.write(file, update(current));
    }
  }
}
