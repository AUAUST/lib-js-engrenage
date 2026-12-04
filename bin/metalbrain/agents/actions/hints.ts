import { getRunContext } from "#nexus/cli/index.ts";
import { dataEntry, lineEntry } from "#nexus/reports/index.ts";
import {
  hintInstructions,
  renderInstructions,
} from "#tools/metalbrain/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function ({
  base,
  all,
}: {
  base: string;
  all: boolean;
}): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  await renderInstructions(config);

  const hints = await hintInstructions(config, all ? {} : { base });

  const lines = hints.length === 0
    ? [lineEntry("No hints.")]
    : hints.map(({ file, line, pattern, text }) => {
        return lineEntry(`${file}:${line}  ${pattern}  ${text}`);
      });

  reporter.log(dataEntry(hints, lines));
}
