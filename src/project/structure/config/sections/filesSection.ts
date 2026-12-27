import { flat, flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { freeze } from "@auaust/toolkit/object";

import { filesIn } from "#foundation/filesystem";
import { declareSection } from "#foundation/options";
import { listLocationGlobs, type ConfigResolver } from "#project/config";
import {
  readEnvironments,
  type ContributedEnvironment,
} from "#project/environments";
import { listGenerators } from "#project/generators";
import { listScopeConfigs } from "#project/workspaces";
import type { ResolvedFiles } from "#project/structure/types";
import type { Globs } from "#types";

function shippedGlobs(
  environments: readonly ContributedEnvironment[],
  code: "published" | "private",
): Globs {
  return flatMap(environments, ({ namespace, environment }) => {
    return namespace.code === code ? (environment.globs ?? []) : [];
  });
}

async function listFixtures(scopes: readonly ConfigResolver[]): Promise<Globs> {
  const fixtures = await awaitAll(
    map(scopes, async (scope) => {
      const tests = await scope.resolve("tests");

      return filesIn(tests.dirs, tests.fixtures);
    }),
  );

  return flat(fixtures);
}

export const filesSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<ResolvedFiles> {
    const [
      environments,
      scopes,
      groups,
      resources,
      generators,
    ] = await awaitAll([
      readEnvironments(config),
      listScopeConfigs(config),
      config.resolve("workspaces"),
      config.resolve("resources"),
      listGenerators(config),
    ]);

    return freeze({
      generated: [
        ...flatMap(environments, ({ environment: { dirs, generated } }) => {
          return filesIn(dirs, generated ?? []);
        }),
        ...flatMap(groups, ({ dirs, generated }) => filesIn(dirs, generated)),
        ...flatMap(resources.list({ generated: true }), ({ location }) => {
          return listLocationGlobs(location);
        }),
        ...flatMap(generators, ({ outputs }) => outputs),
      ],
      fixtures: await listFixtures(scopes),
      published: shippedGlobs(environments, "published"),
      private: [
        ...shippedGlobs(environments, "private"),
        ...flatMap(groups, ({ globs }) => globs),
      ],
    });
  },
});
