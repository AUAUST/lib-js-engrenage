import { isDeepStrictEqual } from "node:util";

import { toArray } from "@auaust/toolkit/array";
import { entries, getOwn } from "@auaust/toolkit/object";

import { renderEffectCeilings } from "#batiment/structure/utils/renderEffectCeilings.ts";
import { renderPurpose } from "#batiment/structure/utils/renderPurpose.ts";
import type { ResolvedEffects } from "#batiment/effects";
import type { ResolvedRoleContract, ResolvedRoles } from "#batiment/roles";
import type { ResolvedStructure } from "#batiment/structure/types";

interface RoleRow {
  name: string;
  contract: ResolvedRoleContract;
  namespaces: string[];
}

function code(value: string): string {
  return `\`${value}\``;
}

function renderExports({
  exports: { values, types },
  index,
  subpath,
  reexport,
}: ResolvedRoleContract): string {
  return [
    values === undefined ? undefined : `values ${code(values)}`,
    types === undefined ? undefined : `types ${code(types)}`,
    index === "root"
      ? `index ${code(index)}`
      : index
        ? code("index")
        : undefined,
    subpath === "root"
      ? `subpath ${code(subpath)}`
      : subpath
        ? code("subpath")
        : undefined,
    reexport === undefined
      ? undefined
      : `reexport ${reexport.map(code).join("/")}`,
  ]
    .filter((value) => value !== undefined)
    .join(", ");
}

export function renderProjectMapRoles(
  structure: ResolvedStructure,
  roles: Readonly<Partial<Record<string, ResolvedRoles>>>,
  { levels, purposes }: ResolvedEffects,
): string[] {
  const rows: RoleRow[] = [];

  for (const [namespace, resolved] of entries(roles)) {
    if (structure[namespace] === undefined) {
      continue;
    }

    const candidates = [
      ...entries(resolved?.roles ?? {}),
      ...entries(structure[namespace]?.roles ?? {}).map(([name, role]) => {
        return [name, role.contract] as const;
      }),
    ];

    for (const [name, contract] of candidates) {
      const existing = rows.find((row) => {
        return row.name === name && isDeepStrictEqual(row.contract, contract);
      });

      if (existing === undefined) {
        rows.push({
          name,
          contract,
          namespaces: [namespace],
        });
      } else if (!existing.namespaces.includes(namespace)) {
        existing.namespaces.push(namespace);
      }
    }
  }

  return [
    "",
    "## Roles",
    "",
    `Effect levels, purest first: ${levels.map(code).join(" < ")}. A role's level caps both what its modules do while they evaluate and what their exports do once invoked, unless it states its \`evaluation\` and \`invocation\` ceilings apart. A role with an invocation ceiling imports at runtime only roles whose invocation ceiling is that level or a purer one. Global roles import each other, and domains only with \`import type\`. Other domains import a role's modules one by one only when it is \`public\`, otherwise only through its domain's index. They import a \`collected\` role's modules inside sub-domains too, past their parent domains' surfaces, and a \`modules\` role's directly; no index lists them. Only a \`stateful\` role's modules keep state across calls of their exports, writing state their module declares once invoked; state a module writes only while it evaluates passes in every role.`,
    "",
    ...levels.map((level) => {
      const purpose = getOwn(purposes, level);

      if (purpose === undefined) {
        throw new Error(`The effect level ${level} has no purpose`);
      }

      return `- ${code(level)}: ${purpose}`;
    }),
    "",
    "| Role | Purpose | Files | Companions | Exports | Level | Imports | Namespaces |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
    ...rows.map(({ name, contract, namespaces }) => {
      const files = toArray(contract.file ?? [])
        .map(code)
        .join(", ");

      const companions = toArray(contract.companions ?? [])
        .map(code)
        .join(", ");

      const imports = [
        contract.typeOnly ? "type-only" : undefined,
        contract.public ? "public" : undefined,
        contract.collected ? "collected" : undefined,
        contract.surface === "modules" ? "modules" : undefined,
      ]
        .filter((value) => value !== undefined)
        .join(", ");

      const purpose = renderPurpose(contract);

      const level = [
        renderEffectCeilings(contract.effects),
        contract.stateful ? "stateful" : undefined,
      ]
        .filter((value) => {
          return value !== undefined && value !== "";
        })
        .join(", ");

      return `| ${code(name)} | ${purpose} | ${files} | ${companions} | ${renderExports(contract)} | ${level} | ${imports} | ${namespaces.map(code).join(", ")} |`;
    }),
  ];
}
