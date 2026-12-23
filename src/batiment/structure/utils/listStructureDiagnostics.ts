import { assemble, flatMap } from "@auaust/toolkit/array";

import { collectStructureNodes } from "#batiment/structure/utils/collectStructureNodes.ts";
import { describeStray } from "#batiment/structure/utils/describeStray.ts";
import { listSharedPathDiagnostics } from "#batiment/structure/utils/listSharedPathDiagnostics.ts";
import { renderCardinalityViolation } from "#batiment/structure/utils/renderCardinalityViolation.ts";
import type { StructureDiagnostic } from "#batiment/report";
import type {
  NamespaceStructure,
  StructureNode,
} from "#batiment/structure/types";

function listNodeFindings(
  id: string,
  node: StructureNode,
  namespace: Omit<NamespaceStructure, "diagnostics">,
): StructureDiagnostic[] {
  const located = {
    severity: "error",
    namespace: id,
    path: node.path,
  } as const;

  return assemble(
    namespace.strictness === "strict" &&
      node.kind === "unclassified" && [
        {
          ...located,
          code: "unclassified" as const,
          message: node.reason === undefined
            ? "unclassified"
            : `unclassified (${node.reason})`,
          files: [],
        },
      ],
    (node.strays ?? []).map((stray) => {
      const { code, file } = stray;
      const cause = describeStray(stray);
      const message = `${file} matches no role of ${id}`;

      return {
        severity: namespace.strictness === "strict"
          ? ("error" as const)
          : ("warning" as const),
        code,
        message: cause === undefined ? message : `${message}: ${cause}`,
        namespace: id,
        files: [file],
      };
    }),
    (node.cardinality ?? []).map((violation) => {
      return {
        ...located,
        code: "cardinality" as const,
        message: renderCardinalityViolation(violation),
        files: violation.files,
      };
    }),
  );
}

/**
 * Lists the findings of the walked `namespace`, naming it by `id`, its
 * namespace ID.
 */
export function listStructureDiagnostics(
  id: string,
  namespace: Omit<NamespaceStructure, "diagnostics">,
): StructureDiagnostic[] {
  const nodes = collectStructureNodes(namespace.root);

  return [
    ...flatMap(nodes, (node) => listNodeFindings(id, node, namespace)),
    ...listSharedPathDiagnostics(id, namespace),
    ...namespace.unreached.map(({ path, kind, config, files }) => {
      const sources = assemble(config && ["the config"], files);

      return {
        severity: "error" as const,
        code: "unreached" as const,
        message: `unreached ${kind}, declared by ${sources.join(", ")}`,
        namespace: id,
        path,
        files,
      };
    }),
    ...nodes
      .filter((node) => {
        return (
          (node.kind === "domain" || node === namespace.root) &&
          node.purpose === undefined
        );
      })
      .map((node) => {
        const root = node === namespace.root;

        return {
          severity: "warning" as const,
          code: "missing-purpose" as const,
          message: root
            ? "has no purpose: set one on its environment's `structure`."
            : "has no purpose: set one on its `domains` entry.",
          namespace: id,
          path: root ? (namespace.dirs[0] ?? id) : node.path,
          files: [],
        };
      }),
  ];
}
