import type { Directory, Files } from "#types";

/**
 * A Python directory a gate step runs in.
 */
export interface SelectedPythonDirectory {
  /**
   * The directory, from the project root.
   */
  readonly dir: Directory;
  /**
   * The directory's absolute path.
   */
  readonly cwd: Directory;
  /**
   * The Python files selecting it, relative to it; `undefined` when every
   * directory is selected.
   */
  readonly files: Files | undefined;
}
