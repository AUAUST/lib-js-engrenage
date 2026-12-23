import type { Alias, StructureReport } from "#batiment/structure";

/**
 * What batiment's commands read of the project they run in, answered by the host
 * their executable binds.
 */
export interface CommandHost {
  /**
   * The report on the structure of every scope of the project.
   */
  report(): Promise<StructureReport>;
  /**
   * The aliases of every scope, in the order their listing prints them, asked
   * only when no two members of the structure share an address.
   */
  aliases(): Promise<readonly Alias[]>;
}
