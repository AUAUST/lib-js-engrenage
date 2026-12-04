import { freeze, record } from "@auaust/toolkit/object";

import { noRoles } from "#batiment/roles/constants.ts";
import { resolveRoles, type ResolvedRoles } from "#batiment/roles/index.ts";
import { declareSection } from "#foundation/options/index.ts";
import {
  discoverDeclaredEnvironment,
  listEnvironmentEntries,
} from "#project/environments/index.ts";
import { readEnvironmentRoles } from "#project/structure/operations/readEnvironmentRoles.ts";
import type { ConfigResolver } from "#project/config/index.ts";

async function resolveEnvironmentRoles(
  config: ConfigResolver,
  name: string,
): Promise<ResolvedRoles> {
  const roles = await readEnvironmentRoles(config, name);

  return roles === undefined
    ? noRoles
    : resolveRoles({ ...roles, namespace: name });
}

export const environmentRolesSection = declareSection({
  async resolve(
    _input,
    config: ConfigResolver,
  ): Promise<Readonly<Partial<Record<string, ResolvedRoles>>>> {
    const environments = await listEnvironmentEntries(config);

    const roles = await Promise.all(
      environments.map(async ({ entry: { name } }) => {
        const { kind } = await discoverDeclaredEnvironment(config, name);

        return kind.structure === undefined
          ? []
          : [[name, await resolveEnvironmentRoles(config, name)] as const];
      }),
    );

    return freeze(record(roles.flat()));
  },
});
