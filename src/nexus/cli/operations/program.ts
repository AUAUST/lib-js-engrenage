import { freeze } from "@auaust/toolkit/object";

import { helpCommandName } from "#nexus/cli/constants.ts";
import { findSubcommand } from "#nexus/cli/utils/findSubcommand.ts";
import {
  nexusDetectors,
  nexusScenarios,
  type ScenarioDetector,
  type ScenarioPrinters,
} from "#nexus/scenarios/index.ts";
import type { CommandDeclaration } from "#nexus/cli/types/CommandDeclaration.ts";
import type { ProgramDeclaration } from "#nexus/cli/types/ProgramDeclaration.ts";

/**
 * Declares a program running `root`; a root group holds nexus's `help` command
 * besides its own subcommands.
 *
 * @throws {TypeError} When `root` declares a `help` subcommand.
 * @pure
 */
export function program({
  root,
  scenarios = nexusScenarios,
  detectors = nexusDetectors,
}: {
  /**
   * The command or group the program's name runs.
   */
  root: CommandDeclaration;
  /**
   * The output scenarios a run may print for, nexus's by default.
   */
  scenarios?: ScenarioPrinters;
  /**
   * Tried in order when `--output` names no scenario, the first naming
   * one winning.
   */
  detectors?: readonly ScenarioDetector[];
}): ProgramDeclaration {
  if (findSubcommand(root, helpCommandName) !== undefined) {
    throw new TypeError(
      `The ${root.name} program declares the ${helpCommandName} command, which nexus reserves`,
    );
  }

  return freeze({
    kind: "program",
    root,
    scenarios,
    detectors: freeze([...detectors]),
  });
}
