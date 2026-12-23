import { describe, expect, test } from "vitest";

import {
  createScopeTree,
  listGraphDiagnostics,
  listNamespaces,
  type NamespaceKind,
  type ScopePackage,
} from "#batiment/scopes";
import { builtinNamespaceKinds } from "#project/environments/constants";

function namespacesOf(kinds: readonly NamespaceKind[], scope?: string) {
  return kinds.map((kind) => {
    const { name } = kind;

    return {
      name,
      kind,
      dirs: [scope === undefined ? name : `${scope}/${name}`],
    };
  });
}

function rightsMessages(
  root: readonly NamespaceKind[],
  theme: readonly NamespaceKind[] = [],
  packages: readonly ScopePackage[] = [],
) {
  const tree = createScopeTree({
    namespaces: namespacesOf(root),
    workspaces: [{ dir: "theme", namespaces: namespacesOf(theme, "theme") }],
    missing: [],
    unmatched: [],
  });

  return listGraphDiagnostics(listNamespaces(tree), packages).map(
    ({ code, message }) => `${code} ${message}`,
  );
}

describe("listGraphDiagnostics", () => {
  test("reports two namespace kinds importing each other", () => {
    expect(
      rightsMessages([
        {
          name: "src",
          level: "enforced",
          imports: { lib: "whole" },
          inward: "open",
        },
        {
          name: "lib",
          level: "enforced",
          imports: { src: "whole" },
          inward: "open",
        },
      ]),
    ).toEqual([
      "rights-cycle top-level namespaces granted imports of each other: lib → src → lib",
    ]);
  });

  test("finds no rights cycle among the built-in kinds, in the root and a workspace depending on it", () => {
    expect(
      rightsMessages(builtinNamespaceKinds, builtinNamespaceKinds, [
        {
          scope: "theme",
          dependencies: ["."],
          installed: [],
          published: false,
        },
      ]),
    ).toEqual([]);
  });
});
