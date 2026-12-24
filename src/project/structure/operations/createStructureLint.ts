import { globSync } from "node:fs";

import { rootScope } from "#batiment/scopes/constants";
import { loadStructurePlugin } from "#batiment/typescript";
import { createGlobMatcher } from "#foundation/filesystem";
import { readEnvironments } from "#project/environments";
import { createEffectHost } from "#project/structure/adapters/createEffectHost.ts";
import type { ConfigResolver } from "#project/config";
import type { StructureLint } from "#project/structure/types";

/**
 * Creates batiment's lint plugin over the model of the scope `config` resolves,
 * hinted effects reported as `info`.
 */
export async function createStructureLint(
  config: ConfigResolver,
): Promise<StructureLint> {
  const {
    context: { root },
  } = await config.context.scope(rootScope);

  const [
    createStructurePlugin,
    structure,
    entities,
    resolveImport,
    grants,
    effects,
    docs,
    globals,
    execution,
    tool,
    tests,
    environments,
  ] = await Promise.all([
    loadStructurePlugin(),
    config.resolve("structure"),
    config.resolve("entities"),
    config.resolve("importResolver"),
    config.resolve("importGrants"),
    config.resolve("effects"),
    config.resolve("docs"),
    config.resolve("environments.globals"),
    config.resolve("environments.execution"),
    config.resolve("build.tool"),
    config.resolve("tests"),
    readEnvironments(config),
  ]);

  const testEnvironment = environments.find(({ entry }) => {
    return entry.name === "tests";
  });

  const isTest = createGlobMatcher(tests.files);

  const isPlacedTest = createGlobMatcher(
    testEnvironment?.environment.globs ?? [],
  );

  const plugin = createStructurePlugin({
    root,
    structure,
    entities,
    resolveImport,
    grants,
    effects,
    effectHost: createEffectHost({
      tags: docs.tags,
      globals,
      execution,
      tool,
    }),
    hasCompanion(companion) {
      return globSync(companion, { cwd: root }).length > 0;
    },
    isMisplacedTest(file) {
      return isTest(file) && !isPlacedTest(file);
    },
  });

  return {
    ...plugin,
    configs: {
      ...plugin.configs,
      "recommended-type-checked": {
        rules: {
          ...plugin.configs["recommended-type-checked"].rules,
          "batiment/import-effect-hints": "info",
        },
      },
    },
  };
}
