import type { Rule, SourceCode } from "eslint";

import { cache } from "@auaust/toolkit/function";

import { isTypeOnlyNode } from "#batiment/typescript/utils/isTypeOnlyNode.ts";
import type { EntityIndex, ImportEdge } from "#batiment/structure";
import type { ImportGraph } from "#batiment/typescript/apis";

interface ImportAnalysis {
  edgeOf(node: Rule.Node, specifier: string): ImportEdge;
}

function createAnalysis(graph: ImportGraph, filename: string): ImportAnalysis {
  const importer = graph.entities.entityOf(filename);
  const scope = graph.entities.scopeOf(filename);
  const edges = new Map<Rule.Node, ImportEdge>();

  function edgeOf(node: Rule.Node, specifier: string): ImportEdge {
    const known = edges.get(node);

    if (known !== undefined) {
      return known;
    }

    const resolved = graph.resolveImport(specifier, filename);

    const targetFile = (
      resolved?.kind === "relative" || resolved?.kind === "alias"
    )
      ? resolved.path
      : undefined;

    const edge: ImportEdge = {
      file: filename,
      importer,
      scope,
      specifier,
      resolved,
      targetFile,
      target: targetFile === undefined
        ? undefined
        : graph.entities.entityOf(targetFile),
      targetScope: resolved?.kind === "scope"
        ? resolved.scope
        : targetFile === undefined
          ? undefined
          : graph.entities.scopeOf(targetFile),
      kind: isTypeOnlyNode(node) ? "type" : "runtime",
    };

    edges.set(node, edge);

    return edge;
  }

  return { edgeOf };
}

// @debt keyed by the entity index alone, so it holds only while the structure and import resolver come from the same loaded config as the index
function createFileAnalyses(_entities: EntityIndex) {
  function analyze(
    _sourceCode: SourceCode,
    graph: ImportGraph,
    filename: string,
  ): ImportAnalysis {
    return createAnalysis(graph, filename);
  }

  return cache(analyze);
}

const fileAnalysesOf = cache(createFileAnalyses);

export function analyzeImports(
  graph: ImportGraph,
  context: Rule.RuleContext,
): ImportAnalysis {
  return fileAnalysesOf(graph.entities)(
    context.sourceCode,
    graph,
    context.filename,
  );
}
