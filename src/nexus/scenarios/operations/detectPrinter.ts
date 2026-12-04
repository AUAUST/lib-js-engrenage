import { detectScenario } from "#nexus/scenarios/operations/detectScenario.ts";
import { loadScenarioPrinter } from "#nexus/scenarios/operations/loadScenarioPrinter.ts";
import { nexusDetectors } from "#nexus/scenarios/operations/nexusDetectors.ts";
import { nexusScenarios } from "#nexus/scenarios/operations/nexusScenarios.ts";
import type { Printer } from "#nexus/reports/index.ts";
import type { ScenarioDetector } from "#nexus/scenarios/types/ScenarioDetector.ts";
import type { ScenarioPrinters } from "#nexus/scenarios/types/ScenarioPrinters.ts";

/**
 * Loads the printer of the scenario `detectors` resolve among `scenarios`, for
 * reports outside any program run.
 *
 * @throws {Error} When no detector names a scenario of `scenarios`.
 */
export function detectPrinter({
  scenarios = nexusScenarios,
  detectors = nexusDetectors,
}: {
  /**
   * The scenarios to pick from, nexus's by default.
   */
  scenarios?: ScenarioPrinters;
  /**
   * Tried in order, the first naming a scenario winning; nexus's by default.
   */
  detectors?: readonly ScenarioDetector[];
} = {}): Promise<Printer> {
  return loadScenarioPrinter(detectScenario(detectors, scenarios), {
    scenarios,
  });
}
