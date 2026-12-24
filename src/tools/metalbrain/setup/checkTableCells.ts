import { findTableCellViolations } from "#metalbrain/instructions";
import { tableCellWords } from "#metalbrain/instructions/constants";
import { throwViolations } from "#metalbrain/records";
import { hasPreferredAgents } from "#metalbrain/runtimes";
import type { LoadedConfig } from "#project/config";

export async function checkTableCells(config: LoadedConfig): Promise<void> {
  const agents = await config.resolve("agents");

  if (!hasPreferredAgents(agents)) {
    return;
  }

  throwViolations(
    `Instruction table cells exceed ${tableCellWords} words:`,
    await findTableCellViolations({
      filesystem: config.context.filesystem,
      instructionFiles: agents.instructionFiles,
    }),
  );
}
