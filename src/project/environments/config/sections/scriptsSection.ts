import { declareSection } from "#foundation/options/index.ts";
import { resolveEnvironment } from "#project/environments/operations/resolveEnvironment.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { ResolvedScripts } from "#project/environments/types/ResolvedScripts.ts";

export const scriptsSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<ResolvedScripts> {
    const option = await config.resolve("scripts.options");

    return resolveEnvironment(config, option, "scripts");
  },
});
