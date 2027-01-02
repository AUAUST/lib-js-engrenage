/**
 * What engrenage reads of a log a package declares; metalbrain, whose releases
 * may lack logs, checks the rest.
 */
export interface LogContribution {
  readonly name: string;
  /**
   * The uppercase letters opening each entry ID.
   */
  readonly prefix: string;
}
