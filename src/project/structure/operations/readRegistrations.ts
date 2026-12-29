import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { freeze, record } from "@auaust/toolkit/object";

import {
  readEnvironmentOptions,
  type ContributedEnvironmentEntry,
} from "#project/environments";
import { readOptionSource } from "#project/structure/operations/readOptionSource.ts";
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

  if (origin.kind !== "declaration" || !builtIn) {
    return freeze({
      key: "environments",
      path,
      origin,
    });
  }

  const { key } = await readEnvironmentOptions(config, name);

  return readOptionSource(config, key, [name, "dirs"]);
}

/**
 * The registrations `environments` resolves, each directory with its source.
 */
export async function readRegistrations(
  config: ConfigResolver,
  entries: readonly ContributedEnvironmentEntry[],
): Promise<readonly EnvironmentRegistration[]> {
  const registrations = await config.resolve("environments");

  const builtIns = new Set(map(entries, ({ entry }) => entry.name));

  return freeze(
    await awaitAll(
      map(registrations, async (registration) => {
        const { name } = registration;

        const source = await readDirsSource(config, name, builtIns.has(name));

        const origins = await awaitAll(
          map(registration.dirs, async (dir) => {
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
