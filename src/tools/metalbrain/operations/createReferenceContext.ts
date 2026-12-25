import { readRepository } from "#tools/github";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { ReferenceContext } from "#foundation/references";
import type { LoadedConfig } from "#project/config";
import type { Directory } from "#types";

/**
 * The context issue references resolve in: the current repository of `root` and
 * the repositories the `github` section registers, as the planning sheet lists
 * them, `loadConfig` called only once a short name needs them.
 */
export async function createReferenceContext(
  root: Directory,
  loadConfig: () => LoadedConfig | Promise<LoadedConfig>,
): Promise<ReferenceContext> {
  const {
    createReferenceContext: createContext,
  } = await loadMetalbrain(root, "commands");

  return createContext({ readRepository }, root, async () => {
    const config = await loadConfig();

    return config.resolve("github");
  });
}
