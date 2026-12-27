import { resolveListOption } from "@auaust/nexus/options";
import {
  filter,
  find,
  flatMap,
  includes,
  map,
  toDeduplicated,
  first as toolkitFirst,
  toSorted,
} from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, getOwn } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { listStaticFileGlobs } from "#batiment/roles";
import { getNamespaceId } from "#batiment/scopes";
import { rootScope } from "#batiment/scopes/constants";
import { filesIn } from "#foundation/filesystem";
import {
  listLanguageFiles,
  readEnvironmentLanguages,
  readScopeNamespaces,
} from "#project/environments";
import { declarations, testsetup } from "#project/roles";
import { listImportableEnvironments } from "#project/structure";
import {
  environmentDeclarationsFile,
  globalDeclarationsFile,
  toTsconfigGlobs,
  type TsconfigTarget,
} from "#project/tsconfig";
import { createTsconfigListWarnings } from "#tools/typescript/operations/createTsconfigListWarnings.ts";
import { toTsconfigEnvironment } from "#tools/typescript/utils/toTsconfigEnvironment.ts";
import type { EnvironmentInstance } from "#batiment/environments";
import type { JsonEdit } from "#foundation/json";
import type { ConfigResolver, LoadedConfig } from "#project/config";
import type { Directory, File } from "#types";

async function listGlobalDeclarations(
  config: LoadedConfig,
): Promise<readonly File[]> {
  const exists = await config.context.filesystem.exists(globalDeclarationsFile);

  return exists ? [globalDeclarationsFile] : [];
}

function isDirectoryWithin(directory: Directory, ancestor: Directory): boolean {
  return (
    ancestor === "." ||
    directory === ancestor ||
    startsWith(directory, `${ancestor}/`)
  );
}

/**
 * Creates the check of whether the grants of the namespace `name` names, in
 * the scope `config` resolves, reach a directory of that scope: those of the
 * innermost namespace holding it reach it unless they list other directories.
 */
async function createDirectoryReach(
  config: ConfigResolver,
  name: string,
): Promise<(directory: Directory) => boolean> {
  const [{ directories }, namespaces] = await awaitAll([
    config.resolve("importGrants"),
    readScopeNamespaces(config),
  ]);

  const { scopeDir } = config.context;

  // @debt reads the grants of the namespace named after the environment, so an environment placed in a namespace of another name keeps every directory its importable environments hold
  const reaches = directories[getNamespaceId(scopeDir, name)] ?? {};

  const holders = flatMap(entries(namespaces), ([namespace, { dirs }]) => {
    return map(dirs, (dir) => [dir, namespace] as const);
  });

  return (directory) => {
    const [, target] = (
      toolkitFirst(
        toSorted(
          filter(holders, ([dir]) => {
            return isDirectoryWithin(directory, dir);
          }),
          ([first], [second]) => {
            return second.length - first.length;
          },
        ),
      ) ?? []
    );

    const reached = target === undefined
      ? undefined
      : getOwn(reaches, getNamespaceId(scopeDir, target));

    return reached === undefined || includes(reached, directory);
  };
}

/**
 * Lists the `env.d.ts` at the root of each directory of the environments
 * `name`, registered in the scope at `scope`, may import, when it exists and,
 * in that scope, its namespace's grants reach the directory. Its own file
 * already matches its globs.
 */
async function listImportedDeclarations(
  config: LoadedConfig,
  name: string,
  scope: Directory,
): Promise<readonly File[]> {
  const scoped = await config.context.scope(scope);

  const [importable, context, isReached] = await awaitAll([
    listImportableEnvironments(scoped, name),
    config.resolve("structure.context"),
    createDirectoryReach(scoped, name),
  ]);

  const { environments } = await context.discover();

  const candidates = flatMap(importable, (entry) => {
    if (entry.scope === scope && entry.environment === name) {
      return [];
    }

    const instance = find(environments.instances, (candidate) => {
      return (
        candidate.scope === entry.scope &&
        candidate.environment === entry.environment
      );
    });

    const dirs = instance === undefined
      ? []
      : filter(instance.dirs, (dir) => {
          return entry.scope !== scope || isReached(dir);
        });

    return filesIn(dirs, environmentDeclarationsFile);
  });

  const files = toDeduplicated(candidates);

  const existing = await awaitAll(
    map(files, (file) => config.context.filesystem.exists(file)),
  );

  return filter(files, (_file, index) => existing[index]);
}

async function listEnvironmentGlobs(
  config: LoadedConfig,
  { environment: name, scope, dirs, files: matched }: EnvironmentInstance,
): Promise<readonly string[]> {
  const context = await config.resolve("structure.context");

  const { environments } = await context.discover();

  const registered = find(environments.registered, (candidate) => {
    return candidate.scope === scope && candidate.registration.name === name;
  });

  if (registered === undefined) {
    throw new Error(
      `The tsconfig of the ${name} environment includes its placements, yet no environment named ${name} is registered`,
    );
  }

  const languages = await readEnvironmentLanguages(
    await config.context.scope(scope),
    name,
  );

  // @debt file placements enter a root tsconfig's `include` as their registration's globs, a file another environment's placement keeps included too, since listing the matched files would rewrite every generated tsconfig; a workspace tsconfig lists its matched files instead, as globs matched at the project root would reach outside its scope
  const files = scope === rootScope ? registered.files : matched;

  return [...files, ...filesIn(dirs, listLanguageFiles(languages))];
}

async function createDefaultInclude(
  config: LoadedConfig,
  { key, file, scope, instance }: TsconfigTarget,
): Promise<() => readonly string[]> {
  const name = toTsconfigEnvironment(key);

  if (instance === undefined) {
    throw new Error(
      `The ${key} tsconfig includes its environment's placements, yet it checks no environment instance`,
    );
  }

  const globs = await listEnvironmentGlobs(config, instance);

  const declarations = [
    ...(await listGlobalDeclarations(config)),
    ...(await listImportedDeclarations(config, name, scope)),
  ];

  return () => toTsconfigGlobs(file, [...globs, ...declarations]);
}

async function createDistTestsInclude(
  config: LoadedConfig,
  file: File,
): Promise<() => readonly string[]> {
  const tests = await config.resolve("tests");

  const roles = await config.resolve("environmentRoles");

  const globalDeclarations = await listGlobalDeclarations(config);

  return () => {
    const { plain, dist } = tests.patterns;

    const testRoles = roles.tests?.roles;

    const setupFiles = listStaticFileGlobs(testRoles?.[testsetup().name]?.file);

    const declarationFiles = map(
      listStaticFileGlobs(testRoles?.[declarations().name]?.file),
      (glob) => `**/${glob}`,
    );

    // @debt includes the tests namespace's dirs while the target exists for the root tests environment instance, whose placements an `.environment.json` can move elsewhere
    const globs = filesIn(tests.dirs, [
      ...plain,
      ...dist,
      ...setupFiles,
      ...declarationFiles,
    ]);

    return toTsconfigGlobs(file, [...globs, ...globalDeclarations]);
  };
}

export async function produceTsconfigInclude(
  config: LoadedConfig,
  target: TsconfigTarget,
): Promise<readonly JsonEdit[]> {
  const { key, file, include: option } = target;

  if (key === "base") {
    return [];
  }

  const include = resolveListOption(
    option,
    key === "tests.dist"
      ? await createDistTestsInclude(config, file)
      : await createDefaultInclude(config, target),
    await createTsconfigListWarnings(config, key, "include"),
  );

  return include === false ? [] : [{ path: ["include"], value: [...include] }];
}
