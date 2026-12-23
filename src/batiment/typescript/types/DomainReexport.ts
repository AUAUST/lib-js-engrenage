import type { ReexportMode } from "#batiment/typescript/types/ReexportMode.ts";

/**
 * The `reexport` of a domain: what it takes, and the modes its resolved
 * node holds.
 */
export interface DomainReexport {
  readonly input:
    | ReexportMode
    | readonly [ReexportMode, ...(readonly ReexportMode[])]
    | undefined;
  readonly value: readonly ReexportMode[];
}
