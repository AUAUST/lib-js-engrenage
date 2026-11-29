import { map, toDeduplicated } from "@auaust/toolkit/array";
import { entries, getOwn } from "@auaust/toolkit/object";

import { listStaticFileGlobs } from "#batiment/roles/index";
import { rootScope } from "#batiment/scopes/constants";
import { getNamespaceId } from "#batiment/scopes/index";
import { filesIn } from "#foundation/filesystem/index";
import { resolveListOption } from "#foundation/options/index";
import {
  listLanguageFiles,
  readEnvironmentLanguages,
  readScopeNamespaces,
} from "#project/environments/index";
import { declarations, testsetup } from "#project/roles/index";
import { listImportableEnvironments } from "#project/structure/index";
import {
  environmentDeclarationsFile,
  globalDeclarationsFile,
  toTsconfigGlobs,
  type TsconfigTarget,
} from "#project/tsconfig/index";
import { toTsconfigEnvironment } from "#tools/typescript/utils/toTsconfigEnvironment";
import { toTsconfigOptionPath } from "#tools/typescript/utils/toTsconfigOptionPath";
import type { EnvironmentInstance } from "#batiment/environments/index";
import type { JsonEdit } from "#foundation/json/index";
import type { ConfigResolver, LoadedConfig } from "#project/config/index";
import type { Directory } from "#types/Directory";
import type { File } from "#types/File";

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
    directory.startsWith(`${ancestor}/`)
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
  const [{ directories }, namespaces] = await Promise.all([
    config.resolve("importGrants"),
    readScopeNamespaces(config),
  ]);

  const { scopeDir } = config.context;

  // @debt reads the grants of the namespace named after the environment, so an environment placed in a namespace of another name keeps every directory its importable environments hold
  const reaches = directories[getNamespaceId(scopeDir, name)] ?? {};

  const holders = entries(namespaces).flatMap(([namespace, { dirs }]) => {
    return map(dirs, (dir) => [dir, namespace] as const);
  });

  return (directory) => {
    const [, target] = (
      holders
        .filter(([dir]) => isDirectoryWithin(directory, dir))
        .toSorted(([first], [second]) => second.length - first.length)
        .at(0) ?? []
    );

    const reached = target === undefined
      ? undefined
      : getOwn(reaches, getNamespaceId(scopeDir, target));

    return reached === undefined || reached.includes(directory);
  };
}

// @debt Imported environments' `env.d.ts` declare their `define` globals in the importer, whose build does not define them.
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

  const [importable, context, isReached] = await Promise.all([
    listImportableEnvironments(scoped, name),
    config.resolve("structure.context"),
    createDirectoryReach(scoped, name),
  ]);

  const { environments } = await context.discover();

  const candidates = importable.flatMap((entry) => {
    if (entry.scope === scope && entry.environment === name) {
      return [];
    }

    const instance = environments.instances.find((candidate) => {
      return (
        candidate.scope === entry.scope &&
        candidate.environment === entry.environment
      );
    });

    const dirs = instance === undefined
      ? []
      : instance.dirs.filter((dir) => {
          return entry.scope !== scope || isReached(dir);
        });

    return filesIn(dirs, environmentDeclarationsFile);
  });

  const files = toDeduplicated(candidates);

  const existing = await Promise.all(
    map(files, (file) => config.context.filesystem.exists(file)),
  );

  return files.filter((_file, index) => existing[index]);
}

async function listEnvironmentGlobs(
  config: LoadedConfig,
  { environment: name, scope, dirs, files: matched }: EnvironmentInstance,
): Promise<readonly string[]> {
  const context = await config.resolve("structure.context");

  const { environments } = await context.discover();

  const registered = environments.registered.find((candidate) => {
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
    `${toTsconfigOptionPath(key)}.include`,
    config.context.reporter,
  );

  return include === false ? [] : [{ path: ["include"], value: [...include] }];
}
