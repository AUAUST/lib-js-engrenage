import { isDeepStrictEqual } from "node:util";

import {
  filter,
  find,
  includes,
  join,
  map,
  toArray,
} from "@auaust/toolkit/array";
import { entries, getOwn } from "@auaust/toolkit/object";

import { renderEffectCeilings } from "#batiment/structure/utils/renderEffectCeilings.ts";
import { renderPurpose } from "#batiment/structure/utils/renderPurpose.ts";
import type { ResolvedEffects } from "#batiment/effects";
import type {
  ResolvedRoleContract,
  ResolvedRoles,
  RoleContract,
} from "#batiment/roles";
import type { ResolvedStructure } from "#batiment/structure/types";

interface RoleRow {
  name: string;
  contract: ResolvedRoleContract;
  fields: readonly string[];
  namespaces: string[];
}

function code(value: string): string {
  return `\`${value}\``;
}

function renderExports(
  { index }: ResolvedRoleContract,
  fields: readonly string[],
): string {
  return join(
    filter(
      [
        index === "root"
          ? `index ${code(index)}`
          : index
            ? code("index")
            : undefined,
        ...fields,
      ],
      (value) => value !== undefined,
    ),
    ", ",
  );
}

export function renderProjectMapRoles(
  structure: ResolvedStructure,
  roles: Readonly<Partial<Record<string, ResolvedRoles>>>,
  contracts: Readonly<Partial<Record<string, RoleContract>>>,
  { levels, purposes }: ResolvedEffects,
): string[] {
  const rows: RoleRow[] = [];

  for (const [namespace, resolved] of entries(roles)) {
    if (structure[namespace] === undefined) {
      continue;
    }

    const candidates = [
      ...entries(resolved?.roles ?? {}),
      ...map(entries(structure[namespace]?.roles ?? {}), ([name, role]) => {
        return [name, role.contract] as const;
      }),
    ];

    for (const [name, contract] of candidates) {
      const existing = find(rows, (row) => {
        return row.name === name && isDeepStrictEqual(row.contract, contract);
      });

      if (existing === undefined) {
        rows.push({
          name,
          contract,
          fields: contracts[namespace]?.print(contract) ?? [],
          namespaces: [namespace],
        });
      } else if (!includes(existing.namespaces, namespace)) {
        existing.namespaces.push(namespace);
      }
    }
  }

  return [
    "",
    "## Roles",
    "",
    `Effect levels, purest first: ${join(map(levels, code), " < ")}. A role's level caps both what its modules do while they evaluate and what their exports do once invoked, unless it states its \`evaluation\` and \`invocation\` ceilings apart. A role with an invocation ceiling imports at runtime only roles whose invocation ceiling is that level or a purer one. Global roles import each other, and domains only by type imports. Other domains import a role's modules one by one only when it is \`public\`, otherwise only through its domain's index. They import a \`collected\` role's modules inside sub-domains too, past their parent domains' surfaces, and a \`modules\` role's directly; no index lists them. Only a \`stateful\` role's modules keep state across calls of their exports, writing state their module declares once invoked; state a module writes only while it evaluates passes in every role.`,
    "",
    ...map(levels, (level) => {
      const purpose = getOwn(purposes, level);

      if (purpose === undefined) {
        throw new Error(`The effect level ${level} has no purpose`);
      }

      return `- ${code(level)}: ${purpose}`;
    }),
    "",
    "| Role | Purpose | Files | Companions | Exports | Level | Imports | Namespaces |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
    ...map(rows, ({ name, contract, fields, namespaces }) => {
      const files = join(map(toArray(contract.file ?? []), code), ", ");

      const companions = join(
        map(toArray(contract.companions ?? []), code),
        ", ",
      );

      const imports = join(
        filter(
          [
            contract.typeOnly ? "type-only" : undefined,
            contract.public ? "public" : undefined,
            contract.collected ? "collected" : undefined,
            contract.surface === "modules" ? "modules" : undefined,
          ],
          (value) => value !== undefined,
        ),
        ", ",
      );

      const purpose = renderPurpose(contract);

      const level = join(
        filter(
          [
            renderEffectCeilings(contract.effects),
            contract.stateful ? "stateful" : undefined,
          ],
          (value) => {
            return value !== undefined && value !== "";
          },
        ),
        ", ",
      );

      return `| ${code(name)} | ${purpose} | ${files} | ${companions} | ${renderExports(contract, fields)} | ${level} | ${imports} | ${join(map(namespaces, code), ", ")} |`;
    }),
  ];
}
