import type { RunResolution } from "#nexus/cli/types";
import type { ScenarioPrinters } from "#nexus/scenarios";

/**
 * The printers the command `resolution` resolved to binds.
 *
 * @pure
 */
export function readPrinters(
  resolution: RunResolution,
): ScenarioPrinters | undefined {
  return resolution.kind === "invocation" &&
    resolution.declaration.kind === "parsing"
    ? resolution.declaration.printers
    : undefined;
}
