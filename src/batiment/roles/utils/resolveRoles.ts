import { freeze, object } from "@auaust/toolkit";
import { filter, includes, join, map, some } from "@auaust/toolkit/array";
import { entries, record } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { registerRoles } from "#batiment/roles/utils/registerRoles.ts";
import type {
  NamespaceRoles,
  ResolvedRoleContract,
  ResolvedRoles,
  RoleRegistry,
} from "#batiment/roles/types";

// @debt `scopes` names the opt-in roles a namespace, domain or structured role enables, as `StructureParent.scopes` and the structure resolvers do, colliding with the `batiment/scopes` scope tree the `optIn` rename cleared the flag from; `enabled` would match `roles.enable`
export function resolveRoles({
  namespace,
  roles,
  available = [],
  locate,
  contract: roleContract,
  languageIndexFile,
  fallback,
  effects,
  typeImports,
  published,
  scopes = [],
}: NamespaceRoles & {
  namespace: string;
  scopes?: readonly string[];
}): ResolvedRoles {
  const registry: RoleRegistry = {
    contracts: {},
    aliases: {},
  };

  const enabled = filter(available, ({ name }) => {
    return some(scopes, (scope) => {
      return scope === name || startsWith(scope, `${name}/`);
    });
  });

  registerRoles({
    owner: undefined,
    path: `${namespace}.roles`,
    option: [namespace, "roles"],
    roles: [
      ...roles,
      ...map(enabled, (role) => {
        return { ...role, optIn: true };
      }),
    ],
    locate,
    registry,
    contract: roleContract,
    published,
  });

  for (const name of scopes) {
    if (!(name in registry.contracts)) {
      throw new Error(
        `The scope enables the role ${name}, which is not defined for ${namespace}`,
      );
    }
  }

  const resolved: Record<string, ResolvedRoleContract> = {};

  for (const [name, contract] of entries(registry.contracts)) {
    if (contract.optIn && !includes(scopes, name)) {
      continue;
    }

    for (const [position, level] of entries(contract.effects)) {
      if (level !== undefined && !includes(effects.levels, level)) {
        throw new Error(
          `The role ${name} is ranked ${level} for its ${position}, which is not one of the effect levels of ${namespace}: ${join(effects.levels, ", ")}`,
        );
      }
    }

    resolved[name] = typeImports
      ? contract
      : freeze({ ...contract, typeOnly: false });
  }

  const aliases = filter(entries(registry.aliases), ([, target]) => {
    return target in resolved;
  });

  return freeze({
    roles: freeze(resolved),
    ...object.defined({ languageIndexFile, fallback }),
    aliases: freeze(record(aliases)),
    effects,
  });
}
