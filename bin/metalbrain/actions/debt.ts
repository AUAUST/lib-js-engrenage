import { listDebtMarkers } from "#metalbrain/debt";
import { getRunContext } from "#nexus/cli";
import { dataEntry, lineEntry } from "#nexus/reports";
import { createProjectCommentLister } from "#tools/metalbrain/adapters/createProjectCommentLister.ts";
import { loadRunConfig } from "#tools/nexus";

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
