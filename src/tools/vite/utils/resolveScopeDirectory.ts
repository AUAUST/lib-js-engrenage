import { resolveWithin } from "#foundation/filesystem";
import { relativeToScope, type ConfigResolver } from "#project/config";
import type { Directory } from "#types";

/**
 * The absolute path of `directory`, a directory of the scope of `context`.
 */
export function resolveScopeDirectory(
  context: ConfigResolver["context"],
  directory: Directory,
): Directory {
  return resolveWithin(context.root, relativeToScope(context, directory));
}
