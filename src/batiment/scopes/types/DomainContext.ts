import type { DomainContract } from "#batiment/scopes/apis";

/**
 * What a declared structure resolves against: the contract of its domains.
 */
export interface DomainContext {
  readonly domainContract: DomainContract;
}
