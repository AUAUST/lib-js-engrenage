import { cacheAsync } from "@auaust/toolkit/function";
import type { ProjectSource } from "@auaust/metalbrain/commands";

import { metalbrain } from "#constants";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";

async function loadSource({
  context: { root, reporter, filesystem },
}: LoadedConfig): Promise<ProjectSource> {
  const { loadHostedSource } = await loadMetalbrain(root, "commands");

  const source = await loadHostedSource(root, { reporter, filesystem });

  if (source === undefined) {
    throw new Error(
      `${root} declares ${metalbrain} but holds no .config/metalbrain.ts: create it, default-exporting \`defineMetalbrainConfig.at(import.meta.url)()\` of @auaust/engrenage/metalbrain`,
    );
  }

  return source;
}

/**
 * What metalbrain's package reads of `config`'s project, over the files it
 * staged, from metalbrain's own config; one source per loaded config.
 *
 * @throws {Error} That package is not installed, or that config is missing.
 */
export const loadProjectSource = cacheAsync(loadSource);
