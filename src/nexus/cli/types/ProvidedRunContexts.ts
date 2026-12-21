import type { protocolVersion } from "#nexus/cli/constants";
import type { RunContext } from "#nexus/cli/types/RunContext.ts";

/**
 * The run contexts a program run provides, by protocol version: a shape common
 * to all versions, so a copy of any of them reads which ones a run provides.
 */
export interface ProvidedRunContexts {
  readonly [protocolVersion]?: RunContext;
  readonly [version: number]: unknown;
}
