import { record } from "@auaust/toolkit/object";

import { readEnvironments } from "#project/environments";
import type { LoadedConfig } from "#project/config";
import type { ScopeSources } from "#tools/eslint/types/ScopeSources.ts";

export async function resolveScopeSources(
  config: LoadedConfig,
): Promise<ScopeSources> {
  const [environments, tests, files] = await Promise.all([
    readEnvironments(config),
    config.resolve("tests"),
    config.resolve("files"),
  ]);

  return {
    environments: record(
      environments.map((contributed) => {
        return [contributed.entry.name, contributed];
      }),
    ),
    tests,
    files,
  };
}
