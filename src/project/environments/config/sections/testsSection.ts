import { compose } from "@auaust/toolkit/composer";
import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options/index.ts";
import { readTestsExtension } from "#project/environments/operations/readTestsExtension.ts";
import { resolveEnvironment } from "#project/environments/operations/resolveEnvironment.ts";
import { resolveEnvironmentTsconfig } from "#project/environments/operations/resolveEnvironmentTsconfig.ts";
import { composeTestsPatterns } from "#project/environments/utils/composeTestsPatterns.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { ResolvedTests } from "#project/environments/types/ResolvedTests.ts";

export const testsSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<ResolvedTests> {
    const option = await config.resolve("tests.options");

    const patterns = composeTestsPatterns(
      option,
      await readTestsExtension(config),
    );

    return freeze(
      compose(
        {
          mirror: option.enabled && option.mirror,
          patterns,
          files: [...patterns.plain, ...patterns.source, ...patterns.dist],
          fixtures: option.fixtures,
          coverageDir: option.coverageDir,
          dist: freeze({
            tsconfig: await resolveEnvironmentTsconfig(config, "tests.dist"),
          }),
        },
        compose.values(await resolveEnvironment(config, option, "tests")),
      ),
    );
  },
});
