import { filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { freeze } from "@auaust/toolkit/object";

import type { EnvironmentRegistration } from "#batiment/environments";
import type { ConfigResolver } from "#project/config";

/**
 * Lists the registered environments whose preset has a tsconfig, which
 * `environments.<name>.tsconfig` configures.
 */
export async function listTsconfigRegistrations(
  config: ConfigResolver,
): Promise<readonly EnvironmentRegistration[]> {
  const [registrations, presets] = await awaitAll([
    config.resolve("environments"),
    config.resolve("environmentPresets"),
  ]);

  const withTsconfig = new Set(
    map(
      filter(presets, ({ tsconfig }) => {
        return tsconfig === true;
      }),
      ({ name }) => {
        return name;
      },
    ),
  );

  return freeze(
    filter(registrations, ({ preset }) => {
      return withTsconfig.has(preset);
    }),
  );
}
