import { backlog } from "#metalbrain/backlog/constants.ts";
import { readRecordIndex } from "#metalbrain/records/index.ts";
import { getRunContext } from "#nexus/cli/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const index = await readRecordIndex(config.context.filesystem, backlog);

  for (const [name, { purpose, entries }] of Object.entries(index)) {
    reporter.log(
      `${name} (${entries.length})${purpose === undefined ? "" : `: ${purpose}`}`,
    );
  }
}
