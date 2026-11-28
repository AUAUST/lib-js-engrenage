import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import type { Program, Node as TsNode, TypeChecker } from "typescript";

import { getOwn } from "@auaust/toolkit/object";

import { roleContractDefaults } from "#batiment/roles/constants";
import { specDocTier } from "#project/docs/constants";
import { defineStructureRule } from "#tools/eslint/utils/defineStructureRule";
import { getSurfaceIndex } from "#tools/eslint/utils/getSurfaceIndex";
import { hasDocBody } from "#tools/eslint/utils/hasDocBody";
import { isNamedList } from "#tools/eslint/utils/isNamedList";
import { listInlineOptions } from "#tools/eslint/utils/listInlineOptions";
import { listModuleExports } from "#tools/eslint/utils/listModuleExports";
import { listOverloadSignatures } from "#tools/eslint/utils/listOverloadSignatures";
import { readOverload } from "#tools/eslint/utils/readOverload";
import { unwrapExport } from "#tools/eslint/utils/unwrapExport";
import type { EntityIndex } from "#batiment/structure/index";
import type { DocBudget, TagDeclaration } from "#project/docs/index";
import type { SurfaceIndex } from "#tools/eslint/apis/SurfaceIndex";
import type { ModuleExport } from "#tools/eslint/types/ModuleExport";
import type { RuleModule } from "#tools/eslint/types/RuleModule";
import type { SurfaceReach } from "#tools/eslint/types/SurfaceReach";

/**
 * Creates the rule reporting undocumented user-facing declarations, members of
 * exported spec-tier interfaces and members of inline options types, in the files
 * whose tier's `require` is `require`. A tier reaching `surface` reads `package`
 * when `published`, else `domain`.
 */
export function defineDocRequirementRule({
  entities,
  docs,
  published,
  require,
  description,
}: {
  entities: EntityIndex;
  docs: {
    readonly tags: readonly TagDeclaration[];
    readonly budgets: Readonly<Record<string, DocBudget>>;
  };
  published: boolean;
  require: Exclude<DocBudget["require"], "off">;
  description: string;
}): RuleModule {
  const declarations: ReadonlyMap<
    string,
    TagDeclaration
  > = new Map(docs.tags.map((tag) => [tag.name, tag] as const));

  return defineStructureRule({
    entities,
    description,
    messages: {
      required: "`{{name}}` is user-facing: document what its signature cannot state.",
      option: "`{{name}}` configures `{{owner}}`: document what it changes.",
    },
    create(context, { role, contract }) {
      const { sourceCode } = context;

      const tier = contract?.docs ?? roleContractDefaults.docs;
      const budget = getOwn(docs.budgets, tier);

      if (budget === undefined) {
        throw new Error(
          `The role ${role} names the doc tier "${tier}", which \`docs.budgets\` lacks`,
        );
      }

      const services = sourceCode.parserServices;

      if (
        budget.require !== require ||
        services?.program == null ||
        services.esTreeNodeToTSNodeMap == null
      ) {
        return {};
      }

      const reach: SurfaceReach = budget.reach === "surface"
        ? published
          ? "package"
          : "domain"
        : budget.reach;

      const program: Program = services.program;
      const { esTreeNodeToTSNodeMap } = services;
      const checker: TypeChecker = program.getTypeChecker();

      // @debt ESLint types its AST as ESTree, without the TypeScript nodes the parser produces
      const root = sourceCode.ast as unknown as TSESTree.Program;

      const overloads = listOverloadSignatures(root);

      // @debt the ESTree-to-TS node map is untyped here, so nodes are cast `as TsNode` with no stated invariant
      function tsNodeOf(node: TSESTree.Node): TsNode {
        return esTreeNodeToTSNodeMap.get(node) as TsNode;
      }

      const file = tsNodeOf(root);

      function isDocumented(node: TSESTree.Node): boolean {
        return hasDocBody(sourceCode, node, declarations);
      }

      function report(
        node: TSESTree.Node,
        messageId: string,
        data: Record<string, string>,
      ) {
        context.report({
          node,
          messageId,
          data,
        });
      }

      function memberName(member: TSESTree.TypeElement): string {
        // @debt ESLint types its AST as ESTree, without the TypeScript nodes the parser produces
        return "key" in member
          ? sourceCode.getText(member.key as never)
          : "signature";
      }

      function signaturesOf(
        statement: TSESTree.ProgramStatement,
      ): readonly TSESTree.ProgramStatement[] | undefined {
        const overload = readOverload(statement);

        return overload === undefined ? undefined : overloads.get(overload.key);
      }

      function isOverloadImplementation(
        statement: TSESTree.ProgramStatement,
      ): boolean {
        return (
          readOverload(statement)?.implementation === true &&
          signaturesOf(statement) !== undefined
        );
      }

      function isStatementDocumented(
        statement: TSESTree.ProgramStatement,
      ): boolean {
        const signatures = signaturesOf(statement);

        return signatures === undefined
          ? isDocumented(statement)
          : signatures.some((signature) => {
              return isDocumented(signature);
            });
      }

      function isUpstreamReference(node: TSESTree.TypeNode): boolean {
        if (
          node.type !== AST_NODE_TYPES.TSTypeReference ||
          node.typeArguments !== undefined
        ) {
          return false;
        }

        const type = checker.getTypeAtLocation(tsNodeOf(node));
        const symbol = type.aliasSymbol ?? type.getSymbol();

        return (symbol?.declarations ?? []).some((declaration) => {
          const file = declaration.getSourceFile();

          return (
            program.isSourceFileFromExternalLibrary(file) ||
            program.isSourceFileDefaultLibrary(file)
          );
        });
      }

      function isPlainAlias(statement: TSESTree.ProgramStatement): boolean {
        const node = unwrapExport(statement);

        return (
          node.type === AST_NODE_TYPES.TSTypeAliasDeclaration &&
          node.typeParameters === undefined &&
          (isNamedList(node.typeAnnotation) ||
            isUpstreamReference(node.typeAnnotation))
        );
      }

      function implementsDocumented(
        declaration: TSESTree.TSInterfaceDeclaration,
        name: string,
      ): boolean {
        const type = checker.getTypeAtLocation(tsNodeOf(declaration));

        if (!type.isClassOrInterface()) {
          return false;
        }

        return checker.getBaseTypes(type).some((base) => {
          const property = checker.getPropertyOfType(base, name);

          return (
            property !== undefined &&
            property.getDocumentationComment(checker).length > 0
          );
        });
      }

      function checkInterface(declaration: TSESTree.TSInterfaceDeclaration) {
        for (const member of declaration.body.body) {
          const name = memberName(member);

          if (
            !isDocumented(member) &&
            !implementsDocumented(declaration, name)
          ) {
            report(member, "required", { name });
          }
        }
      }

      function checkOptions(literal: TSESTree.TSTypeLiteral, owner: string) {
        for (const member of literal.members) {
          const name = memberName(member);

          if (!isDocumented(member)) {
            report(member, "option", { name, owner });
          }

          if (member.type === AST_NODE_TYPES.TSPropertySignature) {
            for (const nested of listInlineOptions(member, name)) {
              checkOptions(nested, `${owner}.${name}`);
            }
          }
        }
      }

      function checkMembers({ name, symbol, statements }: ModuleExport) {
        for (const statement of statements) {
          if (isOverloadImplementation(statement)) {
            continue;
          }

          const node = unwrapExport(statement);

          if (
            tier === specDocTier &&
            node.type === AST_NODE_TYPES.TSInterfaceDeclaration
          ) {
            checkInterface(node);
          }

          for (const literal of listInlineOptions(statement, symbol.name)) {
            checkOptions(literal, name);
          }
        }
      }

      function check(unit: ModuleExport, surface: SurfaceIndex) {
        if (!surface.isExported(unit.symbol, reach)) {
          return;
        }

        if (
          !unit.statements.every(isStatementDocumented) &&
          !unit.statements.every(isPlainAlias)
        ) {
          context.report({
            loc: {
              start: sourceCode.getLocFromIndex(unit.start),
              end: sourceCode.getLocFromIndex(unit.end),
            },
            messageId: "required",
            data: {
              name: unit.name,
            },
          });
        }

        checkMembers(unit);
      }

      return {
        Program() {
          const surface = getSurfaceIndex(program, entities);

          for (const unit of listModuleExports(checker, root, file)) {
            check(unit, surface);
          }
        },
      };
    },
  });
}
