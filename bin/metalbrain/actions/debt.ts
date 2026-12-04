import { getRunContext } from "#nexus/cli/index.ts";
import { dataEntry, lineEntry } from "#nexus/reports/index.ts";
import { listDebtMarkers } from "#tools/eslint/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (): Promise<void> {
  const { reporter } = getRunContext();

  const markers = await listDebtMarkers(await loadRunConfig());

  const lines = markers.length === 0
    ? [lineEntry("No debt markers.")]
    : markers.map(({ file, line, statement }) => {
        return lineEntry(`${file}:${line}  ${statement}`);
      });

  reporter.log(dataEntry(markers, lines));
}
