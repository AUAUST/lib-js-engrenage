import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import type { SourceCode } from "eslint";

import { flatMap, map, some } from "@auaust/toolkit/array";
import { unique } from "@auaust/toolkit/iterable";

import { defineRoleRule } from "#tools/eslint/utils/defineRoleRule.ts";

type Statements = SourceCode["ast"]["body"];

function isInterface(node: {
  type: string;
}): node is TSESTree.TSInterfaceDeclaration {
  return node.type === AST_NODE_TYPES.TSInterfaceDeclaration;
}

function findInterface(
  node: { type: string } | null | undefined,
): TSESTree.TSInterfaceDeclaration | undefined {
  return node != null && isInterface(node) ? node : undefined;
}

/**
 * Lists the interface declarations of each name, merged ones together.
 */
function listInterfaces(
  statements: Statements,
): Map<string, TSESTree.TSInterfaceDeclaration[]> {
  const interfaces = new Map<string, TSESTree.TSInterfaceDeclaration[]>();

  for (const statement of statements) {
    const declaration = findInterface(
      statement.type === "ExportNamedDeclaration"
        ? statement.declaration
        : statement,
    );

    if (declaration === undefined) {
      continue;
    }

    const merged = interfaces.get(declaration.id.name) ?? [];

    merged.push(declaration);
    interfaces.set(declaration.id.name, merged);
  }

  return interfaces;
}

/**
 * Lists the local names `statement` exports, `undefined` standing for each export
 * that can be no interface of the module.
 */
function listExports(statement: Statements[number]): (string | undefined)[] {
  if (
    statement.type === "ExportDefaultDeclaration" ||
    statement.type === "ExportAllDeclaration"
  ) {
    return [undefined];
  }

  if (statement.type !== "ExportNamedDeclaration") {
    return [];
  }

  const { declaration, source, specifiers } = statement;

  if (declaration != null) {
    return [findInterface(declaration)?.id.name];
  }

  return map(specifiers, ({ local }) => {
    return source == null && local.type === "Identifier"
      ? local.name
      : undefined;
  });
}

function isFunctionTyped(member: TSESTree.TypeElement): boolean {
  return (
    member.type === AST_NODE_TYPES.TSMethodSignature ||
    (member.type === AST_NODE_TYPES.TSPropertySignature &&
      member.typeAnnotation?.typeAnnotation.type ===
        AST_NODE_TYPES.TSFunctionType)
  );
}

export const apiInterface = defineRoleRule({
  description: "A module of `apis` exports exactly one interface, with at least one method or function-typed member.",
  messages: {
    single: "A module of `apis` exports exactly one interface and nothing else.",
    methods: "The interface `{{name}}` has no method nor function-typed member; a data shape belongs in `types/`.",
  },
  create(context) {
    return {
      Program(program) {
        const [name, ...others] = unique(flatMap(program.body, listExports));

        const declarations = name === undefined
          ? undefined
          : listInterfaces(program.body).get(name);

        if (declarations === undefined || others.length > 0) {
          return void context.report({ node: program, messageId: "single" });
        }

        const callable = some(declarations, ({ body }) => {
          return some(body.body, isFunctionTyped);
        });

        if (!callable) {
          context.report({
            node: program,
            messageId: "methods",
            data: { name },
          });
        }
      },
    };
  },
});
