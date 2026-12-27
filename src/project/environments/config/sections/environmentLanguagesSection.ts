import { filter, flatMap, map, toDeduplicated } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options";
import { readEnvironmentLanguages } from "#project/environments/operations/readEnvironmentLanguages.ts";
import type { ConfigResolver } from "#project/config";

/**
 * The names of the languages the active environments of every scope select.
 */
export const environmentLanguagesSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<readonly string[]> {
    const context = await config.resolve("structure.context");

    const { environments } = await context.discover();

    const active = filter(environments.instances, ({ active }) => active);

    const selected = await awaitAll(
      map(active, async ({ scope, environment }) => {
        const languages = await readEnvironmentLanguages(
          await config.context.scope(scope),
          environment,
        );

        return map(languages, ({ name }) => name);
      }),
    );

    return freeze(toDeduplicated(flatMap(selected, (names) => names)));
  },
});
