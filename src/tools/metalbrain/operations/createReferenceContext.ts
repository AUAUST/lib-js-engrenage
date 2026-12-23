import { resolveCurrentRepository } from "#metalbrain/planning";
import { gitReader } from "#tools/github";
import type { ReferenceContext } from "#foundation/references";
import type { LoadedConfig } from "#project/config";
import type { Directory } from "#types";

/**
 * The context issue references resolve in: the current repository of `root` and
 * the repositories the `github` section registers, as the planning sheet lists
 * them, `loadConfig` called only once a short name needs them.
 */
export function createReferenceContext(
  root: Directory,
  loadConfig: () => LoadedConfig | Promise<LoadedConfig>,
): ReferenceContext {
  async function repository() {
    return resolveCurrentRepository(gitReader, root);
  }

  async function registry() {
    const config = await loadConfig();

    const { repositories } = await config.resolve("github");

    return repositories();
  }

  return { repository, registry };
}
