import {
  assemble,
  every,
  filter,
  flatMap,
  includes,
  join,
  map,
  some,
} from "@auaust/toolkit/array";
import { entries, getOwn, values } from "@auaust/toolkit/object";
import { trimEnd } from "@auaust/toolkit/string";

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
  return join(map(values, code), ", ");
}

function renderCell(
  name: string,
  category: ImportCategory,
  grants: ImportGrants,
  { tests, workspaces }: Record<"tests" | "workspaces", readonly string[]>,
): string {
  const forbidden = (
    includes(grants.namespaces[name], category) === true ||
    (category === "dist-artefacts" && includes(workspaces, name))
  );

  if (forbidden) {
    return "never";
  }

  if (includes(tests, name)) {
    const variants = map(values(grants.variants), (categories) => {
      return includes(categories, category) === true;
    });

    if (some(variants, Boolean) && !every(variants, Boolean)) {
      return "per variant";
    }

    if (some(variants, Boolean)) {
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

  return join(
    map([...importers], ([target, names]) => {
      return `${list(names)} import ${code(target)} only through a domain's index, entry and public roles.`;
    }),
    " ",
  );
}

function listCategories(
  namespaces: readonly NamespaceInstance[],
  { entries: entryNamespaces }: ImportGrants,
): readonly (readonly [ImportCategory, string])[] {
  return [
    ["public-entries", importCategories["public-entries"]],
    ["internal-aliases", `import aliases into ${list(entryNamespaces)}`],
    ...map(
      filter(namespaces, ({ id }) => {
        return !includes(entryNamespaces, id);
      }),
      ({ id, title }) => {
        return [id, title] as const;
      },
    ),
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

  const mapped = map(
    filter(entries(structure), ([, namespace]) => {
      return namespace !== undefined;
    }),
    ([name]) => {
      return name;
    },
  );

  const categories = listCategories(namespaces, grants);

  const columns = map(categories, ([category]) => category);

  const testNamespaces = map(
    filter(namespaces, ({ kind }) => {
      return kind.variants !== undefined;
    }),
    ({ id }) => {
      return id;
    },
  );

  const workspaceNamespaces = map(
    filter(namespaces, ({ scope }) => {
      return scope !== rootScope;
    }),
    ({ id }) => {
      return id;
    },
  );

  const variants = new Map(
    map(
      flatMap(namespaces, ({ kind }) => {
        return kind.variants ?? [];
      }),
      (variant) => [variant.name, variant] as const,
    ),
  );

  const variantRows = map([...variants.values()], ({ name, against }) => {
    const reached = getOwn(grants.variants, name) ?? [];

    const holders = filter(namespaces, ({ kind }) => {
      return some(kind.variants, (variant) => variant.name === name) === true;
    });

    const forbidden = filter(columns, (category) => {
      return (
        includes(reached, category) ||
        every(holders, ({ id }) => {
          return includes(grants.namespaces[id], category) === true;
        })
      );
    });

    const allowed = filter(columns, (category) => {
      return !includes(forbidden, category);
    });

    const globs = getOwn(patterns, name) ?? [];

    return `| ${list(globs)} | ${join(against, " and ")} | ${list(allowed)} | ${list(forbidden)} |`;
  });

  return join(
    [
      "# Project map",
      "",
      notice,
      "",
      "## Notation",
      "",
      "Trees: `name*` public domain, `{…}` sub-domains, `<alias>…` import alias, `[isolated]` peers never import each other, `[domains]` every child directory is a domain, `[collects: …]` entry re-exporting those roles from every domain, `[public: …]` roles public in that domain's subtree, `[enables: …]` opt-in roles that member's root files and subtree take, `[debt: …]` why that member does not fit the project's Compass, beside its purpose.",
      "",
      "| Relation | A domain may import |",
      "| --- | --- |",
      ...map(
        filter(entries(importRelations), ([relation]) => {
          return relation !== "scope";
        }),
        ([relation, meaning]) => {
          return `| ${code(relation)} | ${meaning} |`;
        },
      ),
      "",
      "## Namespaces",
      "",
      "| Namespace | Purpose |",
      "| --- | --- |",
      // @debt a structured namespace's purpose and debt come from its walk's root and an unstructured one's from discovery, so one fact has two resolution paths
      ...flatMap(namespaces, ({ id, purpose, debt }) => {
        const root = getOwn(structure, id)?.root;

        const described = renderPurpose({
          purpose: root?.purpose ?? purpose,
          debt: root?.debt ?? debt,
        });

        const directories = filter(root?.children ?? [], ({ kind }) => {
          return kind === "directory";
        });

        return [
          `| ${code(id)} | ${described} |`,
          ...map(directories, (directory) => {
            return `| ${code(id)} › ${code(`${directory.name}/`)} | ${renderPurpose({ purpose: directory.purpose, debt: directory.debt })} |`;
          }),
        ];
      }),
      "",
      trimEnd(
        `The matrix states top-level namespace grants; domain and role boundaries still apply. No importer but its namespace's root \`executable\` file may import a root index or entry file of ${list(grants.elements)}. ${renderSurface(grants)}`,
      ),
      "",
      "| Category | Meaning |",
      "| --- | --- |",
      ...map(categories, ([category, meaning]) => {
        return `| ${code(category)} | ${meaning} |`;
      }),
      "",
      `| from / to | ${join(columns, " | ")} | map |`,
      `| --- |${join(
        map(columns, () => " --- |"),
        "",
      )} --- |`,
      ...map(mapped, (name) => {
        const cells = map(columns, (category) => {
          return renderCell(name, category, grants, {
            tests: testNamespaces,
            workspaces: workspaceNamespaces,
          });
        });

        return `| ${code(name)} | ${join(cells, " | ")} | ${code(`${directory}/${name}.md`)} |`;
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
            `Root ${join(grants.entries, ", ")} never imports another scope.`,
            "",
            "| Workspace | Purpose | Scope dependencies |",
            "| --- | --- | --- |",
            ...map([...grants.scopes], ([scope, dependencies]) => {
              const { purpose, debt } = getOwn(tree.scopes, scope) ?? {};

              return `| ${code(scope)} | ${renderPurpose({ purpose, debt })} | ${dependencies.length === 0 ? "none" : list(dependencies)} |`;
            }),
          ]),
      ...renderProjectMapRoles(structure, roles, contracts, effects),
    ],
    "\n",
  );
}
