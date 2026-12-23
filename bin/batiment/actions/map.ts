import {
  listAddressCollisions,
  renderImportCycles,
  renderStructure,
  renderStructureDiagnostic,
} from "#batiment/structure";
// @debt reports through engrenage's `project/structure` binding until a split CLI finds its host (BL-efac74)
import { getRunContext } from "@auaust/extendo";
import { dataEntry, lineEntry } from "@auaust/extendo/reports";
import { values } from "@auaust/toolkit/object";

import { reportStructure } from "#project/structure";
import { loadRunConfig } from "#tools/extendo";
import type { StructureDiagnosticCode } from "#batiment/report";

// @debt loads engrenage's config until a split CLI finds its host (BL-efac74)

const printedCodes: ReadonlySet<StructureDiagnosticCode> = new Set([
  "unclassified",
  "unclassified-file",
  "mislocated-file",
  "unselected-language",
  "cardinality",
  "unreached",
  "import-cycle",
] as const);

export default async function ({ check }: { check: boolean }): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const report = await reportStructure(config);

  const aliases = listAddressCollisions(report.facts.structure).length > 0
    ? []
    : values(await config.resolve("aliases.scopes")).flatMap(
        ({ global, src }) => {
          return [...global, ...src];
        },
      );

  const lines = [
    ...renderStructure(report.facts.structure, aliases),
    ...renderImportCycles(report.facts.cycles),
  ];

  reporter.log(
    dataEntry(
      { facts: report.facts, diagnostics: report.diagnostics },
      lines.map((line) => {
        return lineEntry(line);
      }),
    ),
  );

  for (const diagnostic of report.diagnostics) {
    if (printedCodes.has(diagnostic.code)) {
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
    report.diagnostics.some(({ severity }) => {
      return severity === "error";
    })
  ) {
    process.exitCode = 1;
  }
}
