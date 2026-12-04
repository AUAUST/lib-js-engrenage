import { resolveCurrentRepository } from "#tools/github";
import type { RecordSiteContext } from "#metalbrain/records";
import type { LoadedConfig } from "#project/config";

/**
 * The context record sites resolve their short issue forms in: the current
 * repository of `config`'s project and the repositories its `github` section
 * registers, as the planning sheet lists them.
 */
export function createRecordSiteContext(
  config: LoadedConfig,
): RecordSiteContext {
  async function repository() {
    return resolveCurrentRepository(config.context.root);
  }

  async function registry() {
    const { repositories } = await config.resolve("github");

    return repositories();
  }

  return { repository, registry };
}
