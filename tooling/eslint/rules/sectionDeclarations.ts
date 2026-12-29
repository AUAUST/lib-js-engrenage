import type { Rule, Scope } from "eslint";

import { map } from "@auaust/toolkit/array";

import { defineRoleRule } from "#tools/eslint";

type Initializer = Extract<
  Scope.DefinitionType,
  { type: "Variable" }
>["node"]["init"];

type ExportStatement = Extract<Rule.Node, { type: "ExportNamedDeclaration" }>;

const declarerName = "declareSection";

function isDeclaration(init: Initializer) {
  return (
    init?.type === "CallExpression" &&
    init.callee.type === "Identifier" &&
    init.callee.name === declarerName
  );
}

function initializerOf(variable: Scope.Variable | undefined): Initializer {
  const definition = variable?.defs[0];

  return definition?.type === "Variable" ? definition.node.init : undefined;
}

/**
 * The names an export statement gives, each with the initializer of the variable
 * it exports, when that variable is the module's own.
 */
function listNamedExports(
  { declaration, specifiers, source }: ExportStatement,
  scope: Scope.Scope,
): { name: string; init: Initializer }[] {
  if (declaration?.type === "VariableDeclaration") {
    return map(declaration.declarations, ({ id, init }) => {
      return { name: id.type === "Identifier" ? id.name : "binding", init };
    });
  }

  if (
    declaration?.type === "FunctionDeclaration" ||
    declaration?.type === "ClassDeclaration"
  ) {
    return [{ name: declaration.id.name, init: undefined }];
  }

  return map(specifiers, ({ local, exported }) => {
    return {
      name: exported.type === "Identifier"
        ? exported.name
        : String(exported.value),
      init: source == null && local.type === "Identifier"
        ? initializerOf(scope.set.get(local.name))
        : undefined,
    };
  });
}

export const sectionDeclarations = defineRoleRule({
  description: "A section module's export is initialized with a `declareSection(…)` call.",
  messages: {
    notDeclared: "Initialize the export `{{name}}` with a `declareSection(…)` call.",
  },
  create(context) {
    function report(node: Rule.Node, name: string) {
      context.report({
        node,
        messageId: "notDeclared",
        data: { name },
      });
    }

    return {
      ExportDefaultDeclaration(node) {
        report(node, "default");
      },
      ExportNamedDeclaration(node) {
        const exports = listNamedExports(
          node,
          context.sourceCode.getScope(node),
        );

        for (const { name, init } of exports) {
          if (!isDeclaration(init)) {
            report(node, name);
          }
        }
      },
    };
  },
});
