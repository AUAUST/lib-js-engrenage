import { flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { readManifestRepository } from "#tools/github";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { ConfigResolver, FileLocation } from "#project/config";

/**
 * Where the rules metalbrain writes from generators sit: those `agents.rules`
 * holds and, where `package.json` names a GitHub repository, metalbrain's planning
 * sheet; nowhere without either or a preferred agent.
 *
 * @throws {Error} The declared package is not installed.
 */
export async function locateGeneratedRules(
  config: ConfigResolver,
): Promise<FileLocation | undefined> {
  const { registry, root } = config.context;

  const { preferred = [] } = await config.resolve("agents");

  if (preferred.length === 0) {
    return;
  }

  const [
    rules,
    repository,
    { planningSheetRule },
    { rulesDirectory },
  ] = await awaitAll([
    registry.contributions("agents.rules", config),
    readManifestRepository(root),
    loadMetalbrain(root, "planning/constants"),
    loadMetalbrain(root, "instructions/constants"),
  ]);

  const names = [
    ...map(rules, ({ entry }) => entry.name),
    ...(repository === undefined ? [] : [planningSheetRule]),
  ];

  if (names.length === 0) {
    return;
  }

  return {
    globs: flatMap(names, (name) => {
      return [
        `${rulesDirectory}/${name}.md`,
        `${rulesDirectory}/${name}/**/*.md`,
      ];
    }),
  };
}
