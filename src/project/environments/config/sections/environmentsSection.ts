import { assemble, filter, find, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { defined, freeze, getOwn, keys } from "@auaust/toolkit/object";
import type { OutputOf } from "@auaust/nexus/options";

import { reconcileEnvironmentDirs } from "#batiment/scopes";
import { rootScope } from "#batiment/scopes/constants";
import { declareSection } from "#foundation/options";
import { environmentsSchema } from "#project/environments/config/schemas/environmentsSchema.ts";
import { listEnvironmentEntries } from "#project/environments/operations/listEnvironmentEntries.ts";
import { listNamespacePlacements } from "#project/environments/operations/listNamespacePlacements.ts";
import { readEnvironmentOptions } from "#project/environments/operations/readEnvironmentOptions.ts";
import { readStructureContext } from "#project/environments/operations/readStructureContext.ts";
import { describeScopedOption } from "#project/environments/utils/describeScopedOption.ts";
import type { EnvironmentRegistration } from "#batiment/environments";
import type { ConfigResolver } from "#project/config";
import type {
  ConfiguredRegistration,
  Execution,
} from "#project/environments/types";
import type { Directory } from "#types";

async function listDefaultRegistrations(
  config: ConfigResolver,
): Promise<readonly EnvironmentRegistration[]> {
  const [entries, placements, claims] = await awaitAll([
    listEnvironmentEntries(config),
    listNamespacePlacements(config),
    config.resolve("environments.claims"),
  ]);

  const contributed = await awaitAll(
    map(entries, async ({ entry: { name, preset = name } }) => {
      const { option } = await readEnvironmentOptions(config, name);

      const dirs = reconcileEnvironmentDirs(name, option.dirs, claims);

      const kept = filter(dirs, (directory) => directory !== rootScope);

      return freeze(
        defined({
          name,
          preset,
          // @debt `<name>.languages` tunes the built-in registration beside `environments.<name>.languages`, two options for one fact, kept since dropping it changes a user surface no issue states
          languages: option.languages,
          dirs: freeze(kept),
          files: freeze(
            kept.length === dirs.length ? [] : assemble(option.files),
          ),
        }),
      );
    }),
  );

  const placed = map(placements, ({ name, preset, dirs = [], files = [] }) => {
    return freeze({
      name,
      preset,
      dirs: freeze([...reconcileEnvironmentDirs(name, dirs, claims)]),
      files: freeze([...files]),
    });
  });

  return [...contributed, ...placed];
}

function registerEnvironment(
  name: string,
  input: OutputOf<typeof environmentsSchema>[string] | undefined,
  fallback: EnvironmentRegistration | undefined,
  scopeDir: Directory,
): ConfiguredRegistration {
  const preset = input?.preset ?? fallback?.preset;

  if (preset === undefined) {
    throw new Error(
      `The environment ${name} names no preset: set ${describeScopedOption(`environments.${name}.preset`, scopeDir)}`,
    );
  }

  const languages = input?.languages ?? fallback?.languages;

  const { globals, apis, syntax, module } = input?.execution ?? {};

  const execution: Execution = defined({
    globals,
    apis,
    syntax,
    module,
  });

  const { bundled, purpose, debt, contributed = {} } = input ?? {};

  return freeze({
    name,
    preset,
    ...defined({ languages }),
    ...(keys(execution).length === 0 ? {} : { execution: freeze(execution) }),
    ...defined({ bundled }),
    dirs: input?.dirs ?? fallback?.dirs ?? freeze([]),
    files: input?.files ?? fallback?.files ?? freeze([]),
    ...defined({ purpose, debt }),
    ...(keys(contributed).length === 0 ? {} : { contributed }),
  });
}

export const environmentsSection = declareSection({
  declaration: environmentsSchema,
  async resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): Promise<readonly ConfiguredRegistration[]> {
    const registered = reading.resolve(await readStructureContext(config));

    const defaults = await listDefaultRegistrations(config);

    const names = new Set([
      ...map(defaults, ({ name }) => name),
      ...keys(registered),
    ]);

    return freeze(
      map([...names], (name) => {
        return registerEnvironment(
          name,
          getOwn(registered, name),
          find(defaults, (registration) => registration.name === name),
          config.context.scopeDir,
        );
      }),
    );
  },
});
