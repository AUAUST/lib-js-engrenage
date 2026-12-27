import { filter, find, includes, join, map } from "@auaust/toolkit/array";

import type { Role } from "#batiment/roles/types";

export function listNamespaceRoles({
  namespace,
  layoutRoles = [],
  roles = [],
  omitRoles = [],
  defaults,
}: {
  namespace: string;
  layoutRoles?: readonly Role[] | undefined;
  roles?: readonly Role[] | undefined;
  omitRoles?: readonly string[] | undefined;
  defaults: readonly Role[];
}): readonly Role[] {
  const defaultNames = new Set(map(defaults, ({ name }) => name));

  const unknown = find(omitRoles, (name) => !defaultNames.has(name));

  if (unknown !== undefined) {
    throw new Error(
      `\`${namespace}.omitRoles\` drops "${unknown}", which is no default role of ${namespace}: ${join([...defaultNames], ", ")}`,
    );
  }

  const listed = new Set(map(roles, ({ name }) => name));

  const configured = [
    ...filter(defaults, ({ name }) => {
      return !includes(omitRoles, name) && !listed.has(name);
    }),
    ...roles,
  ];

  const named = new Set(map(configured, ({ name }) => name));

  return [
    ...configured,
    ...filter(layoutRoles, ({ name }) => {
      return !named.has(name);
    }),
  ];
}
