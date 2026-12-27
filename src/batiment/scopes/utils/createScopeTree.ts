import { filter, find, flatMap, map, sort } from "@auaust/toolkit/array";
import { defined, freeze, values } from "@auaust/toolkit/object";

import {
  namespaceMetadataFile,
  rootScope,
  workspaceMetadataFile,
} from "#batiment/scopes/constants";
import { getNamespaceId } from "#batiment/scopes/utils/getNamespaceId.ts";
import { isInsideScope } from "#batiment/scopes/utils/isInsideScope.ts";
import { resolveStatement } from "#batiment/scopes/utils/resolveStatement.ts";
import type {
  OptionSource,
  StructureDiagnostic,
  StructureDiagnosticCode,
} from "#batiment/report";
import type { NamespaceKind } from "#batiment/scopes/ports";
import type {
  NamespaceInstance,
  Scope,
  ScopeTree,
} from "#batiment/scopes/types";
import type { Directories, Directory, File, Glob } from "#types";

const noFiles = freeze([]);

interface ScopeTreeNamespace {
  readonly name: string;
  readonly kind: NamespaceKind;
  readonly imports?: NamespaceInstance["imports"];
  readonly purpose?: string;
  readonly debt?: string;
  readonly contributed?: NamespaceInstance["contributed"];
  readonly dirs: Directories;
}

interface ScopeTreeRootNamespace extends ScopeTreeNamespace {
  readonly title?: string;
}

type WorkspaceStatement = "purpose" | "debt";

const statements = freeze(["purpose", "debt"] as const);

interface ScopeTreeWorkspace {
  readonly dir: Directory;
  readonly namespaces: readonly ScopeTreeNamespace[];
  readonly metafile?: {
    readonly file: File;
  } & Partial<Record<WorkspaceStatement, string>>;
  readonly declared?: Partial<
    Record<
      WorkspaceStatement,
      { readonly value: string; readonly config: OptionSource }
    >
  >;
}

function createDiagnostic(
  code: StructureDiagnosticCode,
  path: Directory,
  message: string,
): StructureDiagnostic {
  return freeze({
    severity: "error",
    code,
    message,
    path,
    files: noFiles,
  });
}

function createNamespaces(
  scope: Directory,
  namespaces: readonly ScopeTreeRootNamespace[],
): readonly NamespaceInstance[] {
  return freeze(
    map(
      namespaces,
      ({ name, title, kind, imports, purpose, debt, contributed, dirs }) => {
        const id = getNamespaceId(scope, name);

        return freeze(
          defined({
            id,
            scope,
            name,
            title: title ?? `the ${id} namespace's files`,
            kind,
            imports,
            purpose,
            debt,
            contributed,
            dirs,
          }),
        );
      },
    ),
  );
}

export function createScopeTree({
  namespaces,
  workspaces,
  missing,
  unmatched,
}: {
  namespaces: readonly ScopeTreeRootNamespace[];
  workspaces: readonly ScopeTreeWorkspace[];
  missing: readonly { readonly dir: Directory; readonly glob: Glob }[];
  unmatched: readonly { readonly dir: Directory; readonly file: File }[];
}): ScopeTree {
  const diagnostics: StructureDiagnostic[] = [
    ...map(missing, ({ dir, glob }) => {
      return createDiagnostic(
        "missing-workspace",
        dir,
        `directory matched by workspaces.globs.${glob} holds no ${workspaceMetadataFile}`,
      );
    }),
    ...map(unmatched, ({ dir, file }) => {
      return freeze({
        ...createDiagnostic(
          "unmatched-workspace",
          dir,
          `${file} lies in a directory no workspaces.globs entry matches, which workspaces.extra "report" refuses; ignoring it`,
        ),
        files: freeze([file]),
      });
    }),
  ];

  const byDir = new Map<Directory, ScopeTreeWorkspace>();

  for (const workspace of workspaces) {
    if (!byDir.has(workspace.dir)) {
      byDir.set(workspace.dir, workspace);
    }
  }

  const dirs = [...byDir.keys()];

  const scopes: Record<string, Scope> = {
    [rootScope]: freeze({
      key: rootScope,
      dir: rootScope,
      parent: undefined,
      namespaces: createNamespaces(rootScope, namespaces),
    }),
  };

  for (const [dir, workspace] of byDir) {
    const outer = sort(
      filter(dirs, (other) => {
        return other !== dir && isInsideScope(dir, other);
      }),
      (a, b) => a.length - b.length,
    )[0];

    if (outer !== undefined) {
      diagnostics.push(
        createDiagnostic(
          "nested-workspace",
          dir,
          `workspace inside workspace "${outer}", whose scope keeps its files`,
        ),
      );

      continue;
    }

    for (const { name, dirs: namespaceDirs } of namespaces) {
      const container = find(namespaceDirs, (namespaceDir) => {
        return dir === namespaceDir || isInsideScope(dir, namespaceDir);
      });

      // @debt the namespace keeps the workspace inside its `dirs`; only the entity index's nearest-directory lookup takes it out, so the scope tree's namespace dirs overstate its files
      if (container !== undefined) {
        diagnostics.push(
          createDiagnostic(
            "workspace-in-namespace",
            dir,
            `workspace inside directory "${container}" of namespace "${name}", which leaves it out`,
          ),
        );
      }

      if (dir === name) {
        diagnostics.push(
          createDiagnostic(
            "workspace-namespace-name",
            dir,
            `workspace key equal to the name of namespace "${name}"`,
          ),
        );
      }
    }

    const [purpose, debt] = map(statements, (field) => {
      return resolveStatement({
        field,
        dir,
        stated: (
          workspace.metafile && {
            value: workspace.metafile[field],
            file: workspace.metafile.file,
          }
        ),
        declared: workspace.declared?.[field],
        diagnostics,
      });
    });

    scopes[dir] = freeze(
      defined({
        key: dir,
        dir,
        parent: rootScope,
        purpose,
        debt,
        namespaces: createNamespaces(dir, workspace.namespaces),
      }),
    );
  }

  const unstated = flatMap(values(scopes), (scope) => {
    return filter(scope?.namespaces ?? [], ({ kind, purpose }) => {
      return kind.structure === undefined && purpose === undefined;
    });
  });

  return freeze({
    scopes: freeze(scopes),
    diagnostics: freeze([
      ...diagnostics,
      ...map(unstated, ({ id, dirs }) => {
        return freeze({
          ...createDiagnostic(
            "missing-purpose",
            dirs[0] ?? id,
            `has no purpose: set one in its ${namespaceMetadataFile}.`,
          ),
          severity: "warning" as const,
          namespace: id,
        });
      }),
    ]),
  });
}
