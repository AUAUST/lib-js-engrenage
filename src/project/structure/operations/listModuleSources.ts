import { posix } from "node:path";

import { map, toDeduplicated } from "@auaust/toolkit/array";
import { getOwn, keys } from "@auaust/toolkit/object";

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
import type { LanguageEntry } from "#batiment/languages";
import type { ConfigResolver } from "#project/config";
import type { ModuleSource } from "#project/structure/types";
import type { Directory, Files } from "#types";

// @debt keeps its own skip list, apart from the structure walk's, so the cycle check skips neither git-ignored files nor the shared skip constants
const ignoredDirectories = ["**/node_modules", "**/dist"];

function isInHiddenDirectory(dir: Directory, file: string): boolean {
  return posix
    .relative(dir, posix.dirname(file))
    .split("/")
    .some((segment) => segment.startsWith("."));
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
  const nested = keys(placements.dirs).filter((placed) => {
    return placed.startsWith(`${dir}/`);
  });

  const files = await filesystem.list(dir, {
    skip: [...ignoredDirectories, ...map(nested, escapeGlob)],
  });

  return files.filter((file) => {
    return (
      getOwn(placements.files, file) === undefined &&
      !isInHiddenDirectory(dir, file)
    );
  });
}

function isModuleFile(
  file: string,
  languages: readonly LanguageEntry[],
): boolean {
  const name = posix.basename(file);

  return (
    listModuleExtensions(languages).some((extension) => {
      return name.endsWith(extension);
    }) &&
    !listModuleDeclarations(languages).some((declaration) => {
      return name.endsWith(declaration);
    })
  );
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

  if (listModuleExtensions(languages).length === 0) {
    return [];
  }

  const placed = await Promise.all(
    map(dirs, (dir) => listPlacedFiles(config, placements, dir)),
  );

  return [...placed.flat(), ...files].filter((file) => {
    return isModuleFile(file, languages);
  });
}

/**
 * Lists the module files of the active environment instances in every scope, each
 * instance's in the languages its environment selects, declaration files aside.
 */
export async function listModuleSources(
  config: ConfigResolver,
): Promise<readonly ModuleSource[]> {
  const [context, scopes] = await Promise.all([
    config.resolve("structure.context"),
    listScopeConfigs(config),
  ]);

  const { environments } = await context.discover();

  const verbatim = new Map(
    await Promise.all(
      map(scopes, async (scoped) => {
        const { verbatimModuleSyntax } = await scoped.resolve("typescript");

        return [scoped.context.scopeDir, verbatimModuleSyntax] as const;
      }),
    ),
  );

  const findScope = createScopeFinder(verbatim.keys());

  const listed = await Promise.all(
    map(
      environments.instances.filter(({ active }) => active),
      (instance) => {
        return listInstanceModules(config, environments.placements, instance);
      },
    ),
  );

  return map(toDeduplicated(listed.flat()), (file) => {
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
