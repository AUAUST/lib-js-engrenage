import { getRunContext } from "#nexus/cli/index";
import { dataEntry, lineEntry } from "#nexus/reports/index";
import { hintInstructions, renderInstructions } from "#tools/metalbrain/index";
import { loadValidatedConfig } from "#workflows/config/index";

export default async function ({
  base,
  all,
}: {
  base: string;
  all: boolean;
}): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadValidatedConfig(undefined, { reporter });

  await renderInstructions(config);

  const hints = await hintInstructions(config, all ? {} : { base });

  const lines = hints.length === 0
    ? [lineEntry("No hints.")]
    : hints.map(({ file, line, pattern, text }) => {
        return lineEntry(`${file}:${line}  ${pattern}  ${text}`);
      });

  reporter.log(dataEntry(hints, lines));
}
