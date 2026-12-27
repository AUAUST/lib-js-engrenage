import { flat, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { freeze, record } from "@auaust/toolkit/object";

import { resolveRoles, type ResolvedRoles } from "#batiment/roles";
import { noRoles } from "#batiment/roles/constants";
import { declareSection } from "#foundation/options";
import {
  discoverDeclaredEnvironment,
  listEnvironmentEntries,
} from "#project/environments";
import { readEnvironmentRoles } from "#project/structure/operations/readEnvironmentRoles.ts";
import type { ConfigResolver } from "#project/config";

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

    const roles = await awaitAll(
      map(environments, async ({ entry: { name } }) => {
        const { kind } = await discoverDeclaredEnvironment(config, name);

        return kind.structure === undefined
          ? []
          : [[name, await resolveEnvironmentRoles(config, name)] as const];
      }),
    );

    return freeze(record(flat(roles)));
  },
});
