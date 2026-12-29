/**
 * A marker line of a content.
 */
export interface BlockMarker {
  /**
   * The whole line, up to its line feed.
   */
  text: string;
  directive: string;
  args: readonly string[];
  /**
   * Its 1-based line.
   */
  line: number;
  /**
   * The offset it starts at.
   */
  index: number;
}
