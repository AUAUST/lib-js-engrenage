import type { DomainReexport } from "#batiment/typescript/types/DomainReexport.ts";

/**
 * The `reexport` of a role: what it takes, and the modes its resolved contract
 * holds, `undefined` when the root entry leaves its barrel out.
 */
export interface RoleReexport {
  readonly input: DomainReexport["input"];
  readonly value: DomainReexport["value"] | undefined;
}
