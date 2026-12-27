import { find } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { getOwn } from "@auaust/toolkit/object";

import { createEnvironmentTsconfig } from "#project/environments/operations/createEnvironmentTsconfig.ts";
import { toDefaultTsconfigFile } from "#project/environments/utils/toDefaultTsconfigFile.ts";
import type { ConfigResolver } from "#project/config";
import type {
  ResolvedEnvironmentTsconfig,
  TsconfigKey,
} from "#project/tsconfig";

/**
 * The tsconfig of `key`: the `tests.dist` variant's from the tests options, any
 * other from the registration of that name.
 *
 * @throws When no registration named `key` has a preset with a tsconfig.
 */
export async function resolveEnvironmentTsconfig(
  config: ConfigResolver,
  key: TsconfigKey,
): Promise<ResolvedEnvironmentTsconfig> {
  // @debt "tests.dist" is no registration, so it is special-cased here and in testsSection, toDefaultTsconfigFile, listTsconfigTargets, syncTsconfigFiles, toTsconfigEnvironment, createTsconfigListWarnings and the extends, include, paths and skipLibCheck producers; a single lookup from tsconfig key to its environment would remove the branches
  if (key === "tests.dist") {
    const [tests, registrations] = await awaitAll([
      config.resolve("tests.options"),
      config.resolve("environments"),
    ]);

    const registration = find(registrations, ({ name }) => name === "tests");

    return createEnvironmentTsconfig(
      config,
      tests.dist.tsconfig,
      toDefaultTsconfigFile(key, registration),
    );
  }

  const tsconfig = getOwn(await config.resolve("environments.tsconfig"), key);

  if (tsconfig === undefined) {
    throw new Error(
      `No environment named ${key} is registered on a preset with a tsconfig`,
    );
  }

  return tsconfig;
}
