import { posix } from "node:path";

import { isString } from "@auaust/toolkit";
import { map } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import { rootScope } from "#batiment/scopes/constants";
import type { EnvironmentPreset } from "#batiment/environments/ports";
import type {
  EnvironmentRegistration,
  RegisteredEnvironment,
} from "#batiment/environments/types";
import type { Directory } from "#types";

/**
 * Pairs each registration of the scope at `scope` with the preset it names, its
 * languages tuned, its placements resolved against the scope.
 *
 * @throws When a registration names a preset absent from `presets`.
 */
export function resolveRegisteredEnvironments<
  Preset extends EnvironmentPreset,
  Registration extends EnvironmentRegistration,
>(
  presets: readonly Preset[],
  registrations: readonly Registration[],
  scope: Directory,
): readonly RegisteredEnvironment<Preset, Registration>[] {
  const byName = new Map(presets.map((preset) => [preset.name, preset]));

  return freeze(
    registrations.map((registration) => {
      const preset = byName.get(registration.preset);

      if (preset === undefined) {
        throw new Error(
          `The environment ${registration.name} names the environment preset "${registration.preset}", which no active extension contributes`,
        );
      }

      return freeze({
        scope,
        registration,
        preset,
        languages: freeze(
          map(registration.languages ?? preset.languages ?? [], (choice) => {
            return isString(choice) ? freeze({ name: choice }) : choice;
          }),
        ),
        dirs: freeze(
          registration.dirs
            .filter((directory) => directory !== rootScope)
            .map((directory) => posix.join(scope, directory)),
        ),
        files: freeze(
          map(registration.files, (glob) => posix.join(scope, glob)),
        ),
      });
    }),
  );
}
