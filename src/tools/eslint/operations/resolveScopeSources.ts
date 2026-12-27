import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { record } from "@auaust/toolkit/object";

import { readEnvironments } from "#project/environments";
import type { LoadedConfig } from "#project/config";
import type { ScopeSources } from "#tools/eslint/types";

export async function resolveScopeSources(
  config: LoadedConfig,
): Promise<ScopeSources> {
  const [environments, tests, files] = await awaitAll([
    readEnvironments(config),
    config.resolve("tests"),
    config.resolve("files"),
  ]);

  return {
    environments: record(
      map(environments, (contributed) => {
        return [contributed.entry.name, contributed];
      }),
    ),
    tests,
    files,
  };
}
