import { getRunContext } from "@auaust/extendo";
import { dataEntry, lineEntry } from "@auaust/extendo/reports";
import { map, some } from "@auaust/toolkit/array";

import {
  listAddressCollisions,
  renderImportCycles,
  renderStructure,
  renderStructureDiagnostic,
} from "#batiment/structure";
import type { CommandHost } from "#batiment/context";
import type { StructureDiagnosticCode } from "#batiment/report";

const printedCodes: ReadonlySet<StructureDiagnosticCode> = new Set([
  "unclassified",
  "unclassified-file",
  "mislocated-file",
  "unselected-language",
  "cardinality",
  "unreached",
  "import-cycle",
] as const);

export default async function ({
  check,
  loadHost,
}: {
  check: boolean;
  loadHost(): Promise<CommandHost>;
}): Promise<void> {
  const { reporter } = getRunContext();

  const host = await loadHost();

  const report = await host.report();

  const aliases = listAddressCollisions(report.facts.structure).length > 0
    ? []
    : await host.aliases();

  const lines = [
    ...renderStructure(report.facts.structure, aliases),
    ...renderImportCycles(report.facts.cycles),
  ];

  reporter.log(
    dataEntry(
      { facts: report.facts, diagnostics: report.diagnostics },
      map(lines, (line) => {
        return lineEntry(line);
      }),
    ),
  );

  for (const diagnostic of report.diagnostics) {
    const blocks = check && diagnostic.severity === "error";

    if (printedCodes.has(diagnostic.code) && !blocks) {
      continue;
    }

    if (diagnostic.severity === "warning") {
      reporter.warn(renderStructureDiagnostic(diagnostic));
    } else {
      reporter.error(renderStructureDiagnostic(diagnostic));
    }
  }

  if (
    check &&
    some(report.diagnostics, ({ severity }) => {
      return severity === "error";
    })
  ) {
    process.exitCode = 1;
  }
}
