import { getRunContext } from "@auaust/extendo";
import { dataEntry, lineEntry } from "@auaust/extendo/reports";

import { loadRunConfig } from "#tools/extendo";
import { hintInstructions, renderInstructions } from "#tools/metalbrain";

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
