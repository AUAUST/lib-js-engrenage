import { getRunContext } from "@auaust/extendo";
import { dataEntry, lineEntry } from "@auaust/extendo/reports";

import { listDebtMarkers } from "#metalbrain/debt";
import type { CommandHost } from "#metalbrain/commands";

export default async function (host: CommandHost): Promise<void> {
  const { reporter } = getRunContext();

  const project = await host.loadProject();

  const markers = await listDebtMarkers(() => project.listComments());

  const lines = markers.length === 0
    ? [lineEntry("No debt markers.")]
    : markers.map(({ file, line, statement }) => {
        return lineEntry(`${file}:${line}  ${statement}`);
      });

  reporter.log(dataEntry(markers, lines));
}
