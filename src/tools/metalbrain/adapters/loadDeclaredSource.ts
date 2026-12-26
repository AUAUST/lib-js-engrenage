import type { ProjectSource } from "@auaust/metalbrain/commands";

import { metalbrain } from "#constants";
import { loadDeclaredEntry } from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";

/**
 * The source of `config`'s project, over the files it staged, as the metalbrain
 * package it declares reads it from metalbrain's own config.
 *
 * @throws {Error} That package is not installed, or that config is missing.
 */
export async function loadDeclaredSource({
  context: { root, reporter, filesystem },
}: LoadedConfig): Promise<ProjectSource> {
  const { loadHostedSource } = await loadDeclaredEntry(root, "commands");

  const source = await loadHostedSource(root, { reporter, filesystem });

  if (source === undefined) {
    throw new Error(
      `${root} declares ${metalbrain} but holds no .config/metalbrain.ts: create it, default-exporting \`defineMetalbrainConfig.at(import.meta.url)()\` of @auaust/engrenage/metalbrain`,
    );
  }

  return source;
}
