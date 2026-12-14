import { listPackageScripts } from "#project/package/operations/listPackageScripts.ts";
import { joinPackageScripts } from "#project/package/utils/joinPackageScripts.ts";
import type { LoadedConfig } from "#project/config";

/**
 * The command of each contributed script resolving one, or of each of `scripts`:
 * its resolved commands joined with `&&` in the slot's order.
 *
 * @throws When a script set's script is given more than once.
 */
export async function resolvePackageScripts(
  config: LoadedConfig,
  scripts?: readonly string[],
): Promise<ReadonlyMap<string, string>> {
  const { scripts: listed } = await listPackageScripts(config, scripts);

  return joinPackageScripts(listed);
}
