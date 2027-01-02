import { flat, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, freeze, record } from "@auaust/toolkit/object";

import { resolveRoles, type ResolvedRoles } from "#batiment/roles";
import { noRoles } from "#batiment/roles/constants";
import { declareSection } from "#foundation/options";
import { readScopeNamespaces } from "#project/environments";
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
    const namespaces = await readScopeNamespaces(config);

    const roles = await awaitAll(
      map(entries(namespaces), async ([name, { kind }]) => {
        return kind.structure === undefined
          ? []
          : [[name, await resolveEnvironmentRoles(config, name)] as const];
      }),
    );

    return freeze(record(flat(roles)));
  },
});
