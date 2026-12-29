import { deduplicate, some } from "@auaust/toolkit/array";

import { metalbrain, packageJsonFile } from "#constants";
import { listBlockMarkers } from "#foundation/blocks";
import { markdownComment } from "#foundation/markdown/constants";
import { toBlockSyntax } from "#project/sync";
import { loadHostedProject } from "#tools/metalbrain/adapters/loadHostedProject.ts";
import {
  declaresMetalbrain,
  loadProjectFunctions,
} from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";
import type { File } from "#types";

const markdownBlocks = toBlockSyntax({
  name: "Markdown",
  blockComment: markdownComment,
});

/**
 * @throws {Error} An instruction file holds a `@reference` marker, which only
 * metalbrain's package fills.
 */
async function refuseMarkers(config: LoadedConfig): Promise<void> {
  const { filesystem, root } = config.context;

  const { instructionFiles } = await config.resolve("agents");

  const files = await filesystem.glob(instructionFiles);

  for (const file of files) {
    const content = await filesystem.read(file);

    if (
      content !== undefined &&
      some(
        listBlockMarkers(content, markdownBlocks),
        ({ directive }) => directive === "reference",
      )
    ) {
      throw new Error(
        `${file} holds a \`@reference\` block, which ${metalbrain} fills, but ${root} declares no ${metalbrain} in its ${packageJsonFile}: install it`,
      );
    }
  }
}

/**
 * The files the `reference` directive fills: those metalbrain finds holding its
 * blocks, and the project's instruction files, where a misspelled marker fails;
 * none unless `preferred` names an agent.
 *
 * @throws {Error} One needs metalbrain's package, which the project does not
 * declare or has not installed.
 */
export async function listAgentReferenceFiles(
  config: LoadedConfig,
): Promise<readonly File[]> {
  const { root } = config.context;

  if (!(await declaresMetalbrain(root))) {
    await refuseMarkers(config);

    return [];
  }

  const {
    listReferenceFiles,
  } = await loadProjectFunctions(config, ["listReferenceFiles"]);

  const holding = await listReferenceFiles(await loadHostedProject(config));

  const { preferred = [], instructionFiles } = await config.resolve("agents");

  if (preferred.length === 0) {
    return holding;
  }

  return deduplicate([
    ...holding,
    ...(await config.context.filesystem.glob(instructionFiles)),
  ]);
}
