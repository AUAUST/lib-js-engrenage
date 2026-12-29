import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import type { SourceCode } from "eslint";

import { flatMap, map } from "@auaust/toolkit/array";

import { unwrapExport } from "#tools/eslint/defaults/utils/unwrapExport.ts";
import type { MemberKind, ModuleMember } from "#tools/eslint/defaults/types";

type Declared = Omit<ModuleMember, "exported">;

const kindsByNode: ReadonlyMap<string, MemberKind> = new Map([
  [AST_NODE_TYPES.FunctionDeclaration, "functions"],
  [AST_NODE_TYPES.TSDeclareFunction, "functions"],
  [AST_NODE_TYPES.FunctionExpression, "functions"],
  [AST_NODE_TYPES.ArrowFunctionExpression, "functions"],
  [AST_NODE_TYPES.ClassDeclaration, "classes"],
  [AST_NODE_TYPES.ClassExpression, "classes"],
  [AST_NODE_TYPES.TSEnumDeclaration, "values"],
  [AST_NODE_TYPES.TSTypeAliasDeclaration, "types"],
  [AST_NODE_TYPES.TSInterfaceDeclaration, "types"],
]);

function unwrapAssertion(node: TSESTree.Node): TSESTree.Node {
  return node.type === AST_NODE_TYPES.TSAsExpression ||
    node.type === AST_NODE_TYPES.TSSatisfiesExpression
    ? unwrapAssertion(node.expression)
    : node;
}

function declareNamed(
  node: TSESTree.Node,
  id: TSESTree.Node | null,
): Declared | undefined {
  const kind = kindsByNode.get(unwrapAssertion(node).type);

  if (kind !== undefined) {
    return {
      kind,
      name: id?.type === AST_NODE_TYPES.Identifier ? id.name : "default",
      node: id ?? node,
    };
  }
}

function listVariables(
  sourceCode: SourceCode,
  { kind, declarations }: TSESTree.VariableDeclaration,
): Declared[] {
  return flatMap(declarations, (declarator) => {
    const { id, init } = declarator;

    const declared = (
      kind === "const" && id.type === AST_NODE_TYPES.Identifier && init !== null
    )
      ? declareNamed(init, id)
      : undefined;

    if (declared !== undefined) {
      return [declared];
    }

    // @debt ESLint types its AST as ESTree, without the TypeScript nodes the parser produces
    const variables = sourceCode.getDeclaredVariables(declarator as never);

    return map(variables, ({ name, identifiers }) => {
      return {
        kind: "values" as const,
        name,
        node: (identifiers[0] ?? declarator) as TSESTree.Node,
      };
    });
  });
}

function listDeclared(sourceCode: SourceCode, node: TSESTree.Node): Declared[] {
  if (node.type === AST_NODE_TYPES.VariableDeclaration) {
    return listVariables(sourceCode, node);
  }

  const declared = declareNamed(node, "id" in node ? node.id : null);

  return declared === undefined ? [] : [declared];
}

function listExportedNames(statement: TSESTree.ProgramStatement): string[] {
  if (statement.type === AST_NODE_TYPES.ExportNamedDeclaration) {
    return statement.source === null
      ? flatMap(statement.specifiers, ({ local }) => {
          return local.type === AST_NODE_TYPES.Identifier ? [local.name] : [];
        })
      : [];
  }

  if (
    statement.type !== AST_NODE_TYPES.ExportDefaultDeclaration &&
    statement.type !== AST_NODE_TYPES.TSExportAssignment
  ) {
    return [];
  }

  const value = unwrapAssertion(
    statement.type === AST_NODE_TYPES.TSExportAssignment
      ? statement.expression
      : statement.declaration,
  );

  return value.type === AST_NODE_TYPES.Identifier ? [value.name] : [];
}

/**
 * The functions, classes, values and types the module declares at its top level,
 * in order, one of several declarations standing for a member.
 */
export function listModuleMembers(sourceCode: SourceCode): ModuleMember[] {
  // @debt ESLint types its AST as ESTree, without the TypeScript nodes the parser produces
  const { body } = sourceCode.ast as unknown as TSESTree.Program;

  const exportedNames = new Set(flatMap(body, listExportedNames));
  const members = new Map<string, ModuleMember>();

  for (const statement of body) {
    const declaration = unwrapExport(statement);

    for (const declared of listDeclared(sourceCode, declaration)) {
      const key = `${declared.kind} ${declared.name}`;

      if (!members.has(key)) {
        members.set(key, {
          ...declared,
          exported: (
            declaration !== statement || exportedNames.has(declared.name)
          ),
        });
      }
    }
  }

  return [...members.values()];
}
