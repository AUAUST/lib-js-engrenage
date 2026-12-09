import type { Directory } from "#types";

/**
 * A directory of an active foreign namespace selecting Python.
 */
export interface PythonDirectory {
  /**
   * The directory, from the project root.
   */
  readonly dir: Directory;
  /**
   * The file extensions of Python files there, dot included.
   */
  readonly extensions: readonly string[];
}
