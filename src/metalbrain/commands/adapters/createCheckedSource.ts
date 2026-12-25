import type { Reporter } from "@auaust/extendo/reports";

import { createConfigSource } from "#metalbrain/commands/adapters/createConfigSource.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { ProjectSource } from "#metalbrain/commands/ports";
import type { MetalbrainConfig } from "#metalbrain/config";

/**
 * The project metalbrain's own `config` states, with its host's answers.
 *
 * @throws {Error} An option or a listed package is invalid.
 */
export async function createCheckedSource(
  config: MetalbrainConfig,
  options: { readonly reporter: Reporter; readonly filesystem?: Filesystem },
): Promise<ProjectSource> {
  await config.validate();

  const source = await createConfigSource(config, {
    ...options,
    host: await config.loadHost(),
  });

  await Promise.all([source.loadAgents(), source.loadContributions()]);

  return source;
}
