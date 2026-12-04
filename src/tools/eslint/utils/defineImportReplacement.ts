import { iterable } from "@auaust/toolkit";

import { defineReplacement } from "#tools/eslint/utils/defineReplacement.ts";
import type { Convention } from "#tools/eslint/ports/Convention.ts";

function createImportSelectors(source: string, name: string): string[] {
  const imported = `ImportDeclaration[source.value='${source}']`;

  switch (name) {
    case "*": {
      return [
        `${imported} > ImportNamespaceSpecifier`,
        `ExportAllDeclaration[source.value='${source}'][exported]`,
      ];
    }

    case "default": {
      return [
        `${imported} > ImportDefaultSpecifier`,
        `${imported} > ImportSpecifier[imported.name='default']`,
      ];
    }

    default: {
      return [
        `${imported} > ImportSpecifier[imported.name='${name}']`,
        `ExportNamedDeclaration[source.value='${source}'] > ExportSpecifier[local.name='${name}']`,
      ];
    }
  }
}

function createSelector(
  source: string,
  imports: readonly string[] | undefined,
): string {
  if (imports === undefined) {
    return iterable.join(
      iterable.map(
        [
          "ImportDeclaration",
          "ExportNamedDeclaration",
          "ExportAllDeclaration",
          "ImportExpression",
        ],
        (node) => {
          return `${node}[source.value='${source}']`;
        },
      ),
      ", ",
    );
  }

  return iterable.join(
    iterable.flatMap(imports, (name) => createImportSelectors(source, name)),
    ", ",
  );
}

function describeImport(name: string): string {
  switch (name) {
    case "*": {
      return "namespace imports";
    }

    case "default": {
      return "default imports";
    }

    default: {
      return `\`${name}\``;
    }
  }
}

function createTarget(
  source: string,
  imports: readonly string[] | undefined,
): string {
  if (imports === undefined) {
    return `\`${source}\``;
  }

  const importList = new Intl.ListFormat("en", {
    type: "disjunction",
  });

  return `${importList.format(iterable.map(imports, describeImport))} from \`${source}\``;
}

/**
 * Creates a convention reporting imports and re-exports from `source`, or only
 * its listed `imports`, with a message naming `replacement`.
 *
 * @experimental
 */
export function defineImportReplacement({
  source,
  imports,
  ...forward
}: {
  /**
   * Specifier of the module to report.
   */
  source: string;
  /**
   * Names to report, `default` and `*` naming default and namespace imports;
   * every import when unset.
   */
  imports?: readonly string[];
  /**
   * How the message names what to use instead.
   */
  replacement: string;
} & Partial<
  Pick<Convention, "files" | "ignores" | "enabled" | "traits" | "requires">
>): Convention {
  return defineReplacement({
    selector: createSelector(source, imports),
    target: createTarget(source, imports),
    ...forward,
  });
}
