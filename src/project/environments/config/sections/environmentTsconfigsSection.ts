import { freeze, getOwn, record } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options";
import { environmentsSchema } from "#project/environments/config/schemas/environmentsSchema.ts";
import { environmentTsconfigSchema } from "#project/environments/config/schemas/environmentTsconfigSchema.ts";
import { createEnvironmentTsconfig } from "#project/environments/operations/createEnvironmentTsconfig.ts";
import { listTsconfigRegistrations } from "#project/environments/operations/listTsconfigRegistrations.ts";
import { toDefaultTsconfigFile } from "#project/environments/utils/toDefaultTsconfigFile.ts";
import type { ConfigResolver } from "#project/config";
import type { ResolvedEnvironmentTsconfig } from "#project/tsconfig";

export const environmentTsconfigsSection = declareSection({
  declaration: environmentsSchema,
  async resolve(
    input,
    config: ConfigResolver,
  ): Promise<Readonly<Record<string, ResolvedEnvironmentTsconfig>>> {
    const [registrations, withTsconfig] = await Promise.all([
      config.resolve("environments"),
      listTsconfigRegistrations(config),
    ]);

    const registered = input ?? {};

    const names = new Set(withTsconfig.map(({ name }) => name));

    for (const { name, preset } of registrations) {
      if (
        !names.has(name) &&
        getOwn(registered, name)?.tsconfig !== undefined
      ) {
        throw new Error(
          `environments.${name}.tsconfig is set, but the preset ${preset} of the environment ${name} has no tsconfig: unset it`,
        );
      }
    }

    return freeze(
      record(
        withTsconfig.map((registration) => {
          const { name } = registration;

          const path = `environments.${name}.tsconfig`;

          const option = environmentTsconfigSchema.resolve(
            getOwn(registered, name)?.tsconfig,
            { reporter: config.context.reporter },
            path,
          );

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
