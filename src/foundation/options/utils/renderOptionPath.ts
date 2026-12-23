import type { OptionPath } from "#foundation/options/types";

/**
 * `path` as messages name it, its keys joined by dots.
 */
export function renderOptionPath(path: OptionPath): string {
  return path.join(".");
}
