import { some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { metalbrain, packageJsonFile } from "#constants";
import { listBlockMarkers } from "#foundation/blocks";
import { markdownComment } from "#foundation/markdown/constants";
import { toBlockSyntax } from "#project/sync";
import { loadProjectSource } from "#tools/metalbrain/adapters/loadProjectSource.ts";
import { declaresMetalbrain, loadMetalbrain } from "#tools/metalbrain/package";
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
 * The files the `reference` directive fills: none unless `preferred`
 * names an agent.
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

  const [{ listReferenceFiles }, { hasPreferredAgents }] = await awaitAll([
    loadMetalbrain(root, "instructions"),
    loadMetalbrain(root, "runtimes"),
  ]);

  const { filesystem, loadAgents } = await loadProjectSource(config);

  const agents = await loadAgents();

  if (!hasPreferredAgents(agents)) {
    return [];
  }

  return listReferenceFiles({
    filesystem,
    instructionFiles: agents.instructionFiles,
  });
}
