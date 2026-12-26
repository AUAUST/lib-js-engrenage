import { map } from "@auaust/toolkit/array";

import { rulesDirectory } from "#tools/metalbrain/constants";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { ConfigResolver, FileLocation } from "#project/config";

/**
 * Where the rules metalbrain writes from generators sit: those `agents.rules`
 * holds and, while planning is on, metalbrain's planning sheet; nowhere without
 * either or a preferred agent.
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

  const [rules, { planning }, { planningSheetRule }] = await Promise.all([
    registry.contributions("agents.rules", config),
    config.resolve("github"),
    loadMetalbrain(root, "planning/constants"),
  ]);

  const names = [
    ...map(rules, ({ entry }) => entry.name),
    ...(planning ? [planningSheetRule] : []),
  ];

  return names.length === 0
    ? undefined
    : {
        globs: names.flatMap((name) => {
          return [
            `${rulesDirectory}/${name}.md`,
            `${rulesDirectory}/${name}/**/*.md`,
          ];
        }),
      };
}
