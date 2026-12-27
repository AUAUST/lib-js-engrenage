import { resolve } from "node:path";

import type { Rule } from "eslint";

import { join, last, map } from "@auaust/toolkit/array";
import { freeze, getOwn } from "@auaust/toolkit/object";

import {
  getLineageDirectory,
  type BoundaryViolation,
  type ImportCategory,
  type ImportEdge,
  type ImportGrants,
} from "#batiment/structure";
import { boundaryMessages } from "#batiment/typescript/lint/constants";
import { toProjectPath } from "#batiment/typescript/lint/utils/toProjectPath.ts";
import { analyzeImports } from "#batiment/typescript/utils/analyzeImports.ts";
import { visitImportSources } from "#batiment/typescript/utils/visitImportSources.ts";
import type { LintHost } from "#batiment/typescript/lint/ports";
import type { Directory } from "#types";

const projectRoot = ".";

const categoryLabels: Readonly<Record<ImportCategory, string>> = freeze({
  "public-entries": "the package name",
  // @debt names the host's `src` namespace, though the category covers any namespace whose kind holds the package entries
  "internal-aliases": "`src` modules",
  "dist-artefacts": "the build output",
});

function labelCategory(category: ImportCategory): string {
  return getOwn(categoryLabels, category) ?? `\`${category}\` files`;
}

const variantGuidance = freeze({
  plain: {
    reach: "a test of source and dist reaches source only through the package name",
    move: "a source-only test",
  },
  src: {
    reach: "a source-only test imports internals, never the package name",
    move: "a test of source and dist",
  },
  dist: {
    reach: "a dist-only test reaches source only through the package name and the build output",
    move: "a source-only test",
  },
} as const satisfies Record<
  string,
  { readonly reach: string; readonly move: string }
>);

export function defineBoundaryRule({
  host,
  description,
  check,
}: {
  host: LintHost;
  description: string;
  check(edge: ImportEdge, grants: ImportGrants): BoundaryViolation | undefined;
}): Rule.RuleModule {
  const { root, grants } = host;

  function within(base: Directory, path: string): string {
    return toProjectPath(resolve(root, base), resolve(root, path));
  }

  function render(
    {
      boundary,
      fix,
      category,
      unclassified = "",
      directories = [],
    }: BoundaryViolation,
    edge: ImportEdge,
  ): Record<string, string> {
    const {
      file,
      importer,
      specifier,
      targetFile: targetPath = specifier,
      target,
    } = edge;

    const directory = importer === undefined
      ? undefined
      : getLineageDirectory(importer.lineage);

    const environment = directory?.path ?? importer?.path ?? projectRoot;

    const owner = last(importer?.lineage)?.path ?? environment;
    const boundaryPath = boundary?.path ?? environment;
    const path = toProjectPath(root, file);

    // @debt a boundary in another environment or another directory of the importer's namespace renders relative to the importer's directory, as `../admin/…`
    function nameBoundary(): string {
      if (boundary !== undefined && boundary === importer?.lineage[0]) {
        return importer.namespace ?? environment;
      }

      return boundaryPath === environment
        ? environment
        : within(environment, boundaryPath);
    }

    const boundaryName = nameBoundary();

    const guidance = importer?.variant === undefined
      ? undefined
      : getOwn(variantGuidance, importer.variant);

    return {
      file: within(environment, file),
      module: within(owner, file),
      domain: importer?.domain ?? within(environment, file),
      target: within(boundaryPath, targetPath),
      targetDomain: target?.domain ?? within(environment, targetPath),
      boundary: boundaryName,
      order: join(boundary?.layers, " < ") ?? "",
      specifier,
      fix: fix === undefined
        ? `the index of \`${boundaryName}\``
        : `\`${fix}\``,
      path,
      targetPath,
      namespace: importer?.namespace ?? "",
      targetNamespace: target?.namespace ?? "",
      directories: join(
        map(directories, (each) => `\`${each}\``),
        ", ",
      ),
      category: category === undefined ? "" : labelCategory(category),
      scope: edge.scope ?? "",
      targetScope: edge.targetScope ?? "",
      variantReach: guidance?.reach ?? "",
      variantMove: guidance?.move ?? "",
      unknown: importer === undefined ? path : targetPath,
      unclassified,
    };
  }

  return {
    meta: {
      type: "problem",
      docs: { description },
      messages: boundaryMessages,
      schema: [],
    },
    create(context) {
      const analysis = analyzeImports(host, context);

      return visitImportSources((node, specifier) => {
        const edge = analysis.edgeOf(node, specifier);
        const violation = check(edge, grants);

        if (violation !== undefined) {
          context.report({
            node,
            messageId: violation.cause,
            data: render(violation, edge),
          });
        }
      });
    },
  };
}
