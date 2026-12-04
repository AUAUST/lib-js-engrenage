import { renderProjectMap } from "#batiment/structure/index.ts";
import { listMappedEnvironments } from "#project/structure/operations/listMappedEnvironments.ts";
import { resolveTestPatterns } from "#project/structure/operations/resolveTestPatterns.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { Directory } from "#types/Directory.ts";

export async function fillProjectMap(
  config: LoadedConfig,
  directory?: Directory,
): Promise<string> {
  if (directory === undefined) {
    throw new Error(
      "@project-map expects the directory of the environment maps",
    );
  }

  const [
    { structure },
    tree,
    grants,
    roles,
    effects,
    patterns,
  ] = await Promise.all([
    listMappedEnvironments(config),
    config.resolve("scopes"),
    config.resolve("importGrants"),
    config.resolve("environmentRoles"),
    config.resolve("effects"),
    resolveTestPatterns(config),
  ]);

  return renderProjectMap({
    structure,
    tree,
    grants,
    roles,
    effects,
    patterns,
    directory,
  });
}
