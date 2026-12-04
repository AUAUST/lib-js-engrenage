import type { CommandDeclaration } from "#nexus/cli/types/CommandDeclaration.ts";
import type {
  ScenarioDetector,
  ScenarioPrinters,
} from "#nexus/scenarios/index.ts";

/**
 * A program: its root command, the output scenarios it prints for and the
 * detectors resolving one when `--output` names none.
 */
export interface ProgramDeclaration {
  readonly kind: "program";
  readonly root: CommandDeclaration;
  readonly scenarios: ScenarioPrinters;
  readonly detectors: readonly ScenarioDetector[];
}
