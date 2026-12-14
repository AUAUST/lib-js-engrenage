import type { Files } from "#types";

/**
 * The sources a build consumed, the commit it ran at and whether any held
 * uncommitted changes; a build outside any commit records neither.
 */
export interface BuildSourcesRecord {
  readonly sources: Files;
  readonly commit?: string | undefined;
  readonly uncommitted?: boolean | undefined;
}
