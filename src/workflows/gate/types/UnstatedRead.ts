import type { GateSelection } from "#project/gate";

/**
 * A file a gate step takes while the statements on its readers leave it out.
 */
export interface UnstatedRead extends GateSelection {
  readonly step: string;
}
