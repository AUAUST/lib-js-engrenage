import { renderOptionPath, type OptionPath } from "@auaust/nexus/options";

/**
 * @throws {Error} When `path` does not open with the input `name`.
 */
export function assertUnderInput(path: OptionPath, name: string): void {
  if (path[0] !== name) {
    throw new Error(
      `Option path "${renderOptionPath(path)}" is not under input "${name}"`,
    );
  }
}
