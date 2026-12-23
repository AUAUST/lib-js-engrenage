import { assemble } from "@auaust/toolkit/array";
import { entries, getOwn, values } from "@auaust/toolkit/object";

import {
  listNamespaces,
  type NamespaceInstance,
  type ScopeTree,
} from "#batiment/scopes";
import { rootScope } from "#batiment/scopes/constants";
import {
  importCategories,
  importRelations,
} from "#batiment/structure/constants";
import { renderProjectMapRoles } from "#batiment/structure/utils/renderProjectMapRoles.ts";
import { renderPurpose } from "#batiment/structure/utils/renderPurpose.ts";
import type { ResolvedEffects } from "#batiment/effects";
import type { ResolvedRoles, RoleContract } from "#batiment/roles";
import type {
  ImportCategory,
  ImportGrants,
  ResolvedStructure,
} from "#batiment/structure/types";
import type { Directory, Globs } from "#types";

function code(value: string): string {
  return `\`${value}\``;
}

function list(values: readonly string[]): string {
  return values.map(code).join(", ");
}

function renderCell(
  name: string,
  category: ImportCategory,
  grants: ImportGrants,
  { tests, workspaces }: Record<"tests" | "workspaces", readonly string[]>,
): string {
  const forbidden = (
    grants.namespaces[name]?.includes(category) === true ||
    (category === "dist-artefacts" && workspaces.includes(name))
  );

  if (forbidden) {
    return "never";
  }

  if (tests.includes(name)) {
    const variants = values(grants.variants).map((categories) => {
      return categories?.includes(category) === true;
    });

    if (variants.some(Boolean) && !variants.every(Boolean)) {
      return "per variant";
    }

    if (variants.some(Boolean)) {
      return "never";
    }
  }

  return "yes";
}

function renderSurface({ surface }: ImportGrants): string {
  const importers = new Map<string, string[]>();

  for (const [importer, targets] of entries(surface)) {
    for (const target of targets ?? []) {
      importers.set(target, assemble(importers.get(target), [importer]));
    }
  }

  return [...importers]
    .map(([target, names]) => {
      return `${list(names)} import ${code(target)} only through a domain's \`index.ts\`, \`entry.ts\` and public roles.`;
    })
    .join(" ");
}

function listCategories(
  namespaces: readonly NamespaceInstance[],
  { entries: entryNamespaces }: ImportGrants,
): readonly (readonly [ImportCategory, string])[] {
  return [
    ["public-entries", importCategories["public-entries"]],
    ["internal-aliases", `\`#…\` aliases into ${list(entryNamespaces)}`],
    ...namespaces
      .filter(({ id }) => !entryNamespaces.includes(id))
      .map(({ id, title }) => [id, title] as const),
    ["dist-artefacts", importCategories["dist-artefacts"]],
  ];
}

export function renderProjectMap({
  notice,
  structure,
  tree,
  grants,
  patterns,
  roles,
  contracts,
  effects,
  directory,
}: {
  notice: string;
  structure: ResolvedStructure;
  tree: ScopeTree;
  grants: ImportGrants;
  patterns: Readonly<Partial<Record<string, Globs>>>;
  roles: Readonly<Partial<Record<string, ResolvedRoles>>>;
  contracts: Readonly<Partial<Record<string, RoleContract>>>;
  effects: ResolvedEffects;
  directory: Directory;
}): string {
  const namespaces = listNamespaces(tree);

  const mapped = entries(structure)
    .filter(([, namespace]) => namespace !== undefined)
    .map(([name]) => name);

  const categories = listCategories(namespaces, grants);

  const columns = categories.map(([category]) => category);

  const testNamespaces = namespaces
    .filter(({ kind }) => kind.variants !== undefined)
    .map(({ id }) => id);

  const workspaceNamespaces = namespaces
    .filter(({ scope }) => scope !== rootScope)
    .map(({ id }) => id);

  const variants = new Map(
    namespaces
      .flatMap(({ kind }) => {
        return kind.variants ?? [];
      })
      .map((variant) => [variant.name, variant] as const),
  );

  const variantRows = [...variants.values()].map(({ name, against }) => {
    const reached = getOwn(grants.variants, name) ?? [];

    const holders = namespaces.filter(({ kind }) => {
      return kind.variants?.some((variant) => variant.name === name) === true;
    });

    const forbidden = columns.filter((category) => {
      return (
        reached.includes(category) ||
        holders.every(({ id }) => {
          return grants.namespaces[id]?.includes(category) === true;
        })
      );
    });

    const allowed = columns.filter((category) => !forbidden.includes(category));

    const globs = getOwn(patterns, name) ?? [];

    return `| ${list(globs)} | ${against.join(" and ")} | ${list(allowed)} | ${list(forbidden)} |`;
  });

  return [
    "# Project map",
    "",
    notice,
    "",
    "## Notation",
    "",
    "Trees: `name*` public domain, `{…}` sub-domains, `#alias/…` import alias, `[isolated]` peers never import each other, `[domains]` every child directory is a domain, `[collects: …]` entry re-exporting those roles from every domain, `[public: …]` roles public in that domain's subtree, `[debt: …]` why that member does not fit the project's Compass, beside its purpose.",
    "",
    "| Relation | A domain may import |",
    "| --- | --- |",
    ...entries(importRelations)
      .filter(([relation]) => relation !== "scope")
      .map(([relation, meaning]) => `| ${code(relation)} | ${meaning} |`),
    "",
    "## Namespaces",
    "",
    "| Namespace | Purpose |",
    "| --- | --- |",
    // @debt a structured namespace's purpose and debt come from its walk's root and an unstructured one's from discovery, so one fact has two resolution paths
    ...namespaces.flatMap(({ id, purpose, debt }) => {
      const root = getOwn(structure, id)?.root;

      const described = renderPurpose({
        purpose: root?.purpose ?? purpose,
        debt: root?.debt ?? debt,
      });

      const directories = (root?.children ?? []).filter(({ kind }) => {
        return kind === "directory";
      });

      return [
        `| ${code(id)} | ${described} |`,
        ...directories.map((directory) => {
          return `| ${code(id)} › ${code(`${directory.name}/`)} | ${renderPurpose({ purpose: directory.purpose, debt: directory.debt })} |`;
        }),
      ];
    }),
    "",
    `The matrix states top-level namespace grants; domain and role boundaries still apply. No importer but its namespace's root \`executable.ts\` may import a root index or entry file of ${list(grants.elements)}. ${renderSurface(grants)}`.trimEnd(),
    "",
    "| Category | Meaning |",
    "| --- | --- |",
    ...categories.map(([category, meaning]) => {
      return `| ${code(category)} | ${meaning} |`;
    }),
    "",
    `| from / to | ${columns.join(" | ")} | map |`,
    `| --- |${columns.map(() => " --- |").join("")} --- |`,
    ...mapped.map((name) => {
      const cells = columns.map((category) => {
        return renderCell(name, category, grants, {
          tests: testNamespaces,
          workspaces: workspaceNamespaces,
        });
      });

      return `| ${code(name)} | ${cells.join(" | ")} | ${code(`${directory}/${name}.md`)} |`;
    }),
    ...(grants.published && variantRows.length > 0
      ? [
          "",
          "## Test files",
          "",
          "| Files | Runs against | May import | Never |",
          "| --- | --- | --- | --- |",
          ...variantRows,
        ]
      : []),
    ...(grants.scopes.size === 0
      ? []
      : [
          "",
          "## Scopes",
          "",
          importRelations.scope,
          `Root ${grants.entries.join(", ")} never imports another scope.`,
          "",
          "| Workspace | Purpose | Scope dependencies |",
          "| --- | --- | --- |",
          ...[...grants.scopes].map(([scope, dependencies]) => {
            const { purpose, debt } = getOwn(tree.scopes, scope) ?? {};

            return `| ${code(scope)} | ${renderPurpose({ purpose, debt })} | ${dependencies.length === 0 ? "none" : list(dependencies)} |`;
          }),
        ]),
    ...renderProjectMapRoles(structure, roles, contracts, effects),
  ].join("\n");
}
