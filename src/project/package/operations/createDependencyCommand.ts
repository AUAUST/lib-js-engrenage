import type { ResolveCommand } from "#project/package/ports";
import type { PackageName } from "#types";

/**
 * Resolves to `command` while the project depends on `dependency`.
 *
 * @pure
 */
export function createDependencyCommand(
  dependency: PackageName,
  command: string,
): ResolveCommand {
  return async function resolveCommand(config) {
    const { hasDependency } = await config.resolve("dependencies");

    return hasDependency(dependency) ? command : undefined;
  };
}
