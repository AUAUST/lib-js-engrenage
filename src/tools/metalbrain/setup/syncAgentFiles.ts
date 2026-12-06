import { posix } from "node:path";

import { syncFiles } from "#foundation/blocks";
import {
  migrateBacklogCategories,
  removeLegacyBacklogIndex,
} from "#metalbrain/backlog";
import {
  backlog,
  backlogRecordIndex,
  legacyBacklogIndex,
} from "#metalbrain/backlog/constants";
import {
  createInstructionFile,
  formatReferenceMarker,
  getRuleReferences,
  getRuleTemplates,
  getSharedFiles,
  listStaleSkillFiles,
  removeReferenceBlock,
  syncFrontmatter,
  type FragmentRenderer,
  type GeneratedFrontmatter,
  type InstructionRegistry,
} from "#metalbrain/instructions";
import {
  attributionRules,
  mainSharedDirectory,
  mainSharedFiles,
} from "#metalbrain/instructions/constants";
import {
  backfillRecordCreation,
  renameLegacyRecordIds,
} from "#metalbrain/kinds";
import { migrateAgentLogs } from "#metalbrain/logs";
import { writeRecordIndex } from "#metalbrain/records";
import {
  getSkillTemplates,
  hasPreferredAgents,
  placeSkillFiles,
  type ResolvedAgents,
} from "#metalbrain/runtimes";
import { skillFileName } from "#metalbrain/runtimes/constants";
import { loadAgentInputs } from "#tools/metalbrain/operations/loadAgentInputs.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { FragmentSources } from "#metalbrain/facts";
import type { LoadedConfig } from "#project/config";
import type { File, FileSync } from "#types";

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
        await config.filesystem.remove(found);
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

async function removeRuleBlocks(
  filesystem: Filesystem,
  references: ReadonlyMap<string, readonly File[]>,
  reference: string,
) {
  for (const file of references.get(reference) ?? []) {
    const content = await filesystem.read(file);

    if (content === undefined) {
      continue;
    }

    const remaining = removeReferenceBlock(content, reference);

    await (remaining === undefined
      ? filesystem.remove(file)
      : filesystem.write(file, remaining));
  }
}

// @debt finds only rules still registered, gated off by their condition: an extension removed from the config leaves the rules it contributed installed
async function removeInactiveRules(config: {
  filesystem: Filesystem;
  instructions: InstructionRegistry;
}) {
  const references = await getRuleReferences(config);

  for (const { entry, active, reference } of config.instructions) {
    if (entry.kind === "rule" && !active) {
      await removeRuleBlocks(config.filesystem, references, reference);
    }
  }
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
    await filesystem.remove(file);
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
 * Syncs agent files when an agent is preferred: migrations, former record IDs
 * renamed, the backlog index, attribution rules, the main session's shared
 * files, generated skill and rule files. The `blocks` target fills their
 * `@reference` blocks.
 */
export async function syncAgentFiles(loaded: LoadedConfig) {
  const { context } = loaded;

  const config = {
    ...(await loadAgentInputs(loaded)),
    reporter: context.reporter,
    resolve: context.path,
  };

  if (!hasPreferredAgents(config.agents)) {
    return;
  }

  await placeSkillFiles(config);

  await migrateBacklogCategories(
    config.filesystem,
    config.agents.instructionFiles,
  );

  // @debt a log stays Markdown, silently, while an instruction file names it, read before this sync fills the instructions: the sync stopping their mention leaves the migration to the next one, and a project whose own rule names a log never learns why it stays
  await migrateAgentLogs(config.filesystem, config.agents.instructionFiles);

  await renameLegacyRecordIds(
    config.filesystem,
    config.agents.instructionFiles,
  );

  await backfillRecordCreation(config.filesystem);

  const hasBacklog = (
    (await config.filesystem.exists(backlogRecordIndex)) ||
    (await config.filesystem.exists(legacyBacklogIndex))
  );

  await removeLegacyBacklogIndex(config.filesystem);

  if (hasBacklog) {
    await writeRecordIndex(config.filesystem, backlog);
  }

  await syncAttributionRules(config);

  await removeInactiveRules(config);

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

  for (const template of await getSkillTemplates(config)) {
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

  await syncFiles(config, generated);
}
