/**
 * Receives the problems options find that do not fail resolution, such as a list
 * excluding an item its default lacks.
 */
export interface WarningReporter {
  /**
   * Reports a problem in an option's input that does not fail its resolution.
   */
  warn(text: string): void;
}
