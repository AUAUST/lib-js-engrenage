import { map } from "@auaust/toolkit/array";
import { entries, fromEntries } from "@auaust/toolkit/object";

import { validate } from "#foundation/options";
import { githubSchema, readManifestRepository } from "#tools/github";
import type { LoadedConfig } from "#project/config";
import type { MetalbrainDefinition } from "#tools/metalbrain/types";

type Stated = Exclude<
  MetalbrainDefinition["github"],
  (...args: never[]) => unknown
>;

/**
 * Metalbrain's `github` options: those `stated`, the repositories `config`
 * registers or drops, the one `package.json` names, and planning on by default
 * when that is a GitHub one.
 */
export async function loadGithubOptions(config: LoadedConfig, stated: Stated) {
  const [{ planning, repositories }, input, repository] = await Promise.all([
    config.resolve("github"),
    config.input("github"),
    readManifestRepository(config.context.root),
  ]);

  const configured = validate(githubSchema.schema, input, "github");

  const dropped = entries(configured?.repositories ?? {}).filter(
    ([, repository]) => repository === false,
  );

  return {
    planning,
    ...stated,
    repository,
    repositories: {
      ...fromEntries(map(dropped, ([name]) => [name, false] as const)),
      ...fromEntries(await repositories()),
    },
  };
}
