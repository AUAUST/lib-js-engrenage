import type { OptionPath } from "@auaust/nexus/options";

/**
 * `path` as messages name it, its keys joined by dots.
 */
export function renderOptionPath(path: OptionPath): string {
  return path.join(".");
}
