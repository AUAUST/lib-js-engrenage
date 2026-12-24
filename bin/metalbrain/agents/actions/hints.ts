import { getRunContext } from "@auaust/extendo";
import { dataEntry, lineEntry } from "@auaust/extendo/reports";

import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  {
    base,
    all,
  }: {
    base: string;
    all: boolean;
  },
): Promise<void> {
  const { reporter } = getRunContext();

  const project = await host.loadProject();

  await project.renderInstructions();

  const hints = await project.hintInstructions(all ? {} : { base });

  const lines = hints.length === 0
    ? [lineEntry("No hints.")]
    : hints.map(({ file, line, pattern, text }) => {
        return lineEntry(`${file}:${line}  ${pattern}  ${text}`);
      });

  reporter.log(dataEntry(hints, lines));
}
