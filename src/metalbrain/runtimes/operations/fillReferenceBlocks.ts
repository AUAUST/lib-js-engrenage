import { syncBlocks } from "#foundation/blocks";
import { describeThrown } from "#foundation/thrown";
import { debtMarker } from "#metalbrain/debt/constants";
import {
  listReferenceFiles,
  type FragmentRenderer,
  type InstructionRegistry,
} from "#metalbrain/instructions";
import { markdownBlocks } from "#metalbrain/instructions/constants";
import { createReferenceFiller } from "#metalbrain/runtimes/operations/createReferenceFiller.ts";
import type { FragmentSources } from "#metalbrain/facts";
import type { AgentRuntime } from "#metalbrain/runtimes/ports";
import type { ResolvedAgents } from "#metalbrain/runtimes/types";
import type { Workspace } from "#metalbrain/workspace";

const debtDirective = debtMarker.slice(1);

/**
 * Fills the `@reference` blocks of a workspace's instruction files, leaving each
 * whose reference resolves to nothing as it is, once `warn` was told why, and
 * those of the `directives` others own.
 *
 * @throws {Error} Naming the file and line, on a directive nobody owns, a block
 * left open or one naming no single reference.
 */
export async function fillReferenceBlocks({
  warn,
  directives,
  ...config
}: {
  workspace: Workspace;
  agents: Pick<ResolvedAgents, "instructionFiles" | "snippetsDir">;
  fragments: FragmentSources;
  instructions: InstructionRegistry;
  renderer: FragmentRenderer;
  runtimes: readonly AgentRuntime[];
  /**
   * The names of the directives and line markers others own.
   */
  directives: readonly string[];
  warn(message: string): void;
}): Promise<void> {
  const { filesystem } = config.workspace;

  const fill = createReferenceFiller(config);

  const known = new Set([debtDirective, ...directives]);

  const files = await listReferenceFiles({
    filesystem,
    instructionFiles: config.agents.instructionFiles,
  });

  for (const file of files) {
    const content = await filesystem.read(file);

    if (content === undefined) {
      continue;
    }

    let filled: string;

    try {
      filled = await syncBlocks(
        content,
        markdownBlocks,
        {
          async reference(...args) {
            const found = await fill(args, file);

            if ("body" in found) {
              return found.body;
            }

            warn(`${found.unresolved}: its block is left untouched`);
          },
        },
        {
          known,
        },
      );
    } catch (error) {
      throw new Error(`${file}: ${describeThrown(error)}`, { cause: error });
    }

    await filesystem.write(file, filled);
  }
}
