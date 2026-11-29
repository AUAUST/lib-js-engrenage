/**
 * What invoking and reading a member path cost.
 */
export interface MemberRank {
  /**
   * Cost of invoking the path: its member's rank, else its unit's.
   */
  readonly level: string | undefined;
  /**
   * Cost of reading the path: the rank of the longest ranked member
   * path starting it.
   */
  readonly member: string | undefined;
}
