import { resolveCurrentRepository } from "#tools/github/index.ts";
import type { RecordSiteContext } from "#metalbrain/records/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";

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
