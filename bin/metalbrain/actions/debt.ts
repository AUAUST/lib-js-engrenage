import { getRunContext } from "@auaust/extendo";
import { dataEntry, lineEntry } from "@auaust/extendo/reports";

import { listDebtMarkers } from "#metalbrain/debt";
import { loadRunConfig } from "#tools/extendo";
import { createProjectCommentLister } from "#tools/metalbrain/adapters/createProjectCommentLister.ts";

export default async function (): Promise<void> {
  const { reporter } = getRunContext();

  const markers = await listDebtMarkers(
    createProjectCommentLister(await loadRunConfig()),
  );

  const lines = markers.length === 0
    ? [lineEntry("No debt markers.")]
    : markers.map(({ file, line, statement }) => {
        return lineEntry(`${file}:${line}  ${statement}`);
      });

  reporter.log(dataEntry(markers, lines));
}
