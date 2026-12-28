import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { freeze, getOwn, record } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options";
import { environmentsSchema } from "#project/environments/config/schemas/environmentsSchema.ts";
import { createEnvironmentTsconfig } from "#project/environments/operations/createEnvironmentTsconfig.ts";
import { listTsconfigRegistrations } from "#project/environments/operations/listTsconfigRegistrations.ts";
import { describeScopedOption } from "#project/environments/utils/describeScopedOption.ts";
import { toDefaultTsconfigFile } from "#project/environments/utils/toDefaultTsconfigFile.ts";
import type { ConfigResolver } from "#project/config";
import type { ResolvedEnvironmentTsconfig } from "#project/tsconfig";

export const environmentTsconfigsSection = declareSection({
  declaration: environmentsSchema,
  async resolve(
    input,
    config: ConfigResolver,
    reading,
  ): Promise<Readonly<Record<string, ResolvedEnvironmentTsconfig>>> {
    const [registrations, withTsconfig] = await awaitAll([
      config.resolve("environments"),
      listTsconfigRegistrations(config),
    ]);

    const registered = input ?? {};

    const names = new Set(map(withTsconfig, ({ name }) => name));

    for (const { name, preset } of registrations) {
      if (
        !names.has(name) &&
        getOwn(registered, name)?.tsconfig !== undefined
      ) {
        throw new Error(
          `${describeScopedOption(`environments.${name}.tsconfig`, config.context.scopeDir)} is set, but the preset ${preset} of the environment ${name} has no tsconfig: unset it`,
        );
      }
    }

    return freeze(
      record(
        map(withTsconfig, (registration) => {
          const { name } = registration;

          const option = reading
            .entry(name)
            .entry("tsconfig")
            .resolve(undefined);

          return [
            name,
            createEnvironmentTsconfig(
              config,
              option,
              toDefaultTsconfigFile(name, registration),
            ),
          ] as const;
        }),
      ),
    );
  },
});
