import type { StructureContract } from "#batiment/scopes/types/StructureContract.ts";

/**
 * What a declared structure resolves against: the contracts of its members.
 */
export interface NodeContext {
  readonly structureContract: StructureContract;
}
