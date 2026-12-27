import { awaitAll } from "@auaust/toolkit/async";

import { validate } from "#foundation/options";
import { githubSchema, readManifestRepository } from "#tools/github";
import type { LoadedConfig } from "#project/config";
import type { MetalbrainDefinition } from "#tools/metalbrain/types";

type Stated = Exclude<
  MetalbrainDefinition["github"],
  (...args: never[]) => unknown
>;

/**
 * Metalbrain's `github` options: those `stated`, the repositories `config` states
 * with their visibility or drops, the one `package.json` names, and planning on
 * by default when that is a GitHub one.
 */
export async function loadGithubOptions(config: LoadedConfig, stated: Stated) {
  const [input, repository] = await awaitAll([
    config.input("github"),
    readManifestRepository(config.context.root),
  ]);

  const configured = validate(githubSchema.schema, input, "github");

  return {
    planning: repository !== undefined,
    ...stated,
    repository,
    repositories: configured?.repositories ?? {},
  };
}
