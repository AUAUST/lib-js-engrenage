import { posix } from "node:path";

import { filter, flat, map, some, toDeduplicated } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { getOwn, keys } from "@auaust/toolkit/object";
import { endsWith, split, startsWith } from "@auaust/toolkit/string";

import { createScopeFinder } from "#batiment/scopes";
import { escapeGlob } from "#foundation/filesystem";
import { readEnvironmentLanguages } from "#project/environments";
import { listModuleDeclarations } from "#project/structure/utils/listModuleDeclarations.ts";
import { listModuleExtensions } from "#project/structure/utils/listModuleExtensions.ts";
import { listScopeConfigs } from "#project/workspaces";
import type {
  EnvironmentInstance,
  EnvironmentPlacements,
} from "#batiment/environments";
import type { ModuleSource } from "#batiment/typescript";
import type { ConfigResolver } from "#project/config";
import type { Directory, Files } from "#types";

// @debt keeps its own skip list, apart from the structure walk's, so the cycle check skips neither git-ignored files nor the shared skip constants
const ignoredDirectories = ["**/node_modules", "**/dist"];

function isInHiddenDirectory(dir: Directory, file: string): boolean {
  return some(
    split(posix.relative(dir, posix.dirname(file)), "/"),
    (segment) => {
      return startsWith(segment, ".");
    },
  );
}

/**
 * Lists the files `dir`'s placement covers: those no placement nested below it
 * takes, of the same environment or another.
 */
async function listPlacedFiles(
  { context: { filesystem } }: ConfigResolver,
  placements: EnvironmentPlacements,
  dir: Directory,
): Promise<Files> {
  const nested = filter(keys(placements.dirs), (placed) => {
    return startsWith(placed, `${dir}/`);
  });

  const files = await filesystem.list(dir, {
    skip: [...ignoredDirectories, ...map(nested, escapeGlob)],
  });

  return filter(files, (file) => {
    return (
      getOwn(placements.files, file) === undefined &&
      !isInHiddenDirectory(dir, file)
    );
  });
}

function hasSuffix(file: string, suffixes: readonly string[]): boolean {
  return some(suffixes, (suffix) => endsWith(file, suffix));
}

async function listInstanceModules(
  config: ConfigResolver,
  placements: EnvironmentPlacements,
  { environment, scope, dirs, files }: EnvironmentInstance,
): Promise<Files> {
  const languages = await readEnvironmentLanguages(
    await config.context.scope(scope),
    environment,
  );

  const extensions = listModuleExtensions(languages);

  if (extensions.length === 0) {
    return [];
  }

  const declarations = listModuleDeclarations(languages);

  const placed = await awaitAll(
    map(dirs, (dir) => listPlacedFiles(config, placements, dir)),
  );

  return filter([...flat(placed), ...files], (file) => {
    return hasSuffix(file, extensions) && !hasSuffix(file, declarations);
  });
}

/**
 * Lists the module files of the active environment instances in every scope, each
 * instance's in the languages its environment selects, declaration files aside.
 */
export async function listModuleSources(
  config: ConfigResolver,
): Promise<readonly ModuleSource[]> {
  const [context, scopes] = await awaitAll([
    config.resolve("structure.context"),
    listScopeConfigs(config),
  ]);

  const { environments } = await context.discover();

  const verbatim = new Map(
    await awaitAll(
      map(scopes, async (scoped) => {
        const { verbatimModuleSyntax } = await scoped.resolve("typescript");

        return [scoped.context.scopeDir, verbatimModuleSyntax] as const;
      }),
    ),
  );

  const findScope = createScopeFinder(verbatim.keys());

  const listed = await awaitAll(
    map(
      filter(environments.instances, ({ active }) => active),
      (instance) => {
        return listInstanceModules(config, environments.placements, instance);
      },
    ),
  );

  return map(toDeduplicated(flat(listed)), (file) => {
    const scope = findScope(file);
    const verbatimModuleSyntax = verbatim.get(scope);

    if (verbatimModuleSyntax === undefined) {
      throw new Error(
        `${file} lies in the scope ${scope}, which has no config`,
      );
    }

    return { file, verbatimModuleSyntax };
  });
}
