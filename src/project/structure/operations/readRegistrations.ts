import { freeze, record } from "@auaust/toolkit/object";

import {
  readEnvironmentOptions,
  type ContributedEnvironmentEntry,
} from "#project/environments";
import type { EnvironmentRegistration } from "#batiment/environments";
import type { OptionSource } from "#batiment/report";
import type { ConfigResolver } from "#project/config";

/**
 * Finds the option the registration's `dirs` come from: its `environments` entry
 * when a layer sets it, else a built-in's options.
 */
async function readDirsSource(
  config: ConfigResolver,
  name: string,
  builtIn: boolean,
): Promise<OptionSource> {
  const path = ["environments", name, "dirs"];

  const origin = await config.origin("environments", path);

  if (origin.layer !== "declaration" || !builtIn) {
    return freeze({
      key: "environments",
      path,
      origin,
    });
  }

  const { key } = await readEnvironmentOptions(config, name);

  const option = [name, "dirs"];

  return freeze({
    key,
    path: option,
    origin: await config.origin(key, option),
  });
}

/**
 * The registrations `environments` resolves, each directory with its source.
 */
export async function readRegistrations(
  config: ConfigResolver,
  entries: readonly ContributedEnvironmentEntry[],
): Promise<readonly EnvironmentRegistration[]> {
  const registrations = await config.resolve("environments");

  const builtIns = new Set(entries.map(({ entry }) => entry.name));

  return freeze(
    await Promise.all(
      registrations.map(async (registration) => {
        const { name } = registration;

        const source = await readDirsSource(config, name, builtIns.has(name));

        const origins = await Promise.all(
          registration.dirs.map(async (dir) => {
            return [
              dir,
              await config.origin(source.key, source.path, dir),
            ] as const;
          }),
        );

        return freeze({
          ...registration,
          dirsSource: source,
          dirOrigins: freeze(record(origins)),
        });
      }),
    ),
  );
}
