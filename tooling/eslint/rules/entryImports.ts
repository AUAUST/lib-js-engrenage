import { resolve } from "node:path";

import type { Rule } from "eslint";

import { visitImportSources } from "#batiment/typescript";
import { readEntryExports } from "#tooling/eslint/operations/readEntryExports.ts";
import type { RuleModule } from "#tools/eslint";
import type { Directory } from "#types";

interface Surface {
  alias: string;
  directory: Directory;
}

const constantsPath = "/constants";

type Pattern = Extract<Rule.Node, { type: "VariableDeclarator" }>["id"];

function nameOf(node: { type: string; name?: string; value?: unknown }) {
  return node.type === "Identifier" ? node.name : String(node.value);
}

function readPattern(pattern: Pattern) {
  return pattern.type === "ObjectPattern"
    ? pattern.properties.map((property) => {
        return property.type === "Property" && !property.computed
          ? nameOf(property.key)
          : undefined;
      })
    : [undefined];
}

function listNames(node: Rule.Node): (string | undefined)[] {
  if (node.type === "ImportDeclaration") {
    return node.specifiers.map((specifier) => {
      return specifier.type === "ImportSpecifier"
        ? nameOf(specifier.imported)
        : undefined;
    });
  }

  if (node.type === "ExportNamedDeclaration") {
    return node.specifiers.map(({ local }) => nameOf(local));
  }

  const declarator = node.parent?.type === "AwaitExpression"
    ? node.parent.parent
    : undefined;

  return declarator?.type === "VariableDeclarator"
    ? readPattern(declarator.id)
    : [undefined];
}

export const entryImports: RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Code outside a namespace set to leave the package imports only what its domains' package entries export.",
    },
    messages: {
      noEntry: "No package entry exports `{{specifier}}`: use what a public domain's `entry.ts` or `constants.ts` exports.",
      notExported: "Export `{{name}}` from the package entry `{{entry}}`, or do without it.",
      unnamed: "Name what `{{specifier}}` provides, destructuring an awaited `import()`, so it can be checked against the package entry.",
    },
    schema: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        properties: {
          alias: { type: "string" },
          directory: { type: "string" },
        },
        required: ["alias", "directory"],
        additionalProperties: false,
      },
    },
  },
  create(context) {
    // @debt the cast restates the schema above, which nothing checks against `Surface`
    const surfaces = context.options as Surface[];

    return visitImportSources((node, specifier) => {
      const surface = surfaces.find(({ alias }) => {
        return specifier === alias || specifier.startsWith(`${alias}/`);
      });

      if (surface === undefined) {
        return;
      }

      const path = `${surface.directory}${specifier.slice(surface.alias.length)}`;
      const isConstants = path.endsWith(constantsPath);
      const domain = isConstants ? path.slice(0, -constantsPath.length) : path;
      const entry = `${domain}/entry.ts`;
      const exported = readEntryExports(resolve(context.cwd, entry));

      if (exported === undefined) {
        return void context.report({
          node,
          messageId: "noEntry",
          data: { specifier },
        });
      }

      if (isConstants) {
        return;
      }

      for (const name of listNames(node)) {
        if (name === undefined) {
          context.report({
            node,
            messageId: "unnamed",
            data: { specifier },
          });
        } else if (!exported.values.has(name) && !exported.types.has(name)) {
          context.report({
            node,
            messageId: "notExported",
            data: { name, entry },
          });
        }
      }
    });
  },
};
