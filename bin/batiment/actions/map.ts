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

// @debt loads engrenage's config until a split CLI finds its host (BL-efac74)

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

  const structural = new Set(
    values(report.facts.structure).flatMap((namespace) => {
      return namespace?.diagnostics ?? [];
    }),
  );

  for (const diagnostic of report.diagnostics) {
    if (diagnostic.severity === "warning") {
      reporter.warn(renderStructureDiagnostic(diagnostic));
    } else if (
      !structural.has(diagnostic) &&
      diagnostic.code !== "import-cycle"
    ) {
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
