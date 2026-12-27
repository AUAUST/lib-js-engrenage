import type { Rule } from "eslint";

import { every, includes } from "@auaust/toolkit/array";

import { indexRoleName } from "#batiment/roles/constants";
import { defineStructureRule } from "#batiment/typescript/utils/defineStructureRule.ts";
import type { LintHost } from "#batiment/typescript/lint/ports";

const metadata = /^[A-Z][A-Z0-9_]*$/;

/**
 * @provisional Points code consumers run by importing it to an
 * effectful-evaluation role exposed as a package subpath, probing whether
 * such a subpath serves the module as well as a package entry would;
 * decided once a consumer's boot module evaluates effectfully through one
 * (AUAUST/lib-js-engrenage#1158 › Decision 1).
 */
export function indexDeclarations({ entities }: LintHost): Rule.RuleModule {
  return defineStructureRule({
    entities,
    description: "A domain index or an enabled role barrel only re-exports: it declares no local value, except a SCREAMING_CASE constant of metadata, and default-exports no expression; the index.ts of a command group declares its commands.",
    messages: {
      value: "An index.ts only re-exports; move this code into a module of the domain's roles, or, when consumers run it by importing it, into a module of an effectful-evaluation role the package exposes as a subpath.",
    },
    create(context, { fileRole, group }) {
      if (fileRole !== indexRoleName || group) {
        return {};
      }

      return {
        Program(program) {
          for (const statement of program.body) {
            if (statement.type === "ExportDefaultDeclaration") {
              const exportedType: string = statement.declaration.type;

              if (
                exportedType !== "Identifier" &&
                exportedType !== "TSInterfaceDeclaration"
              ) {
                context.report({
                  node: statement,
                  messageId: "value",
                });
              }

              continue;
            }

            const type: string = statement.type;

            const declaration:
              | {
                  type: string;
                  kind?: string;
                  declarations?: {
                    id: { type: string; name?: string };
                  }[];
                }
              | null
              | undefined = type === "ExportNamedDeclaration" && "declaration" in statement ? statement.declaration : statement;

            if (declaration == null) {
              continue;
            }

            const isValue = includes(
              [
                "FunctionDeclaration",
                "ClassDeclaration",
                "ExpressionStatement",
                "TSEnumDeclaration",
                "VariableDeclaration",
              ],
              declaration.type,
            );

            const isMetadata = (
              declaration.type === "VariableDeclaration" &&
              declaration.kind === "const" &&
              every(declaration.declarations ?? [], ({ id }) => {
                return id.type === "Identifier" && metadata.test(id.name ?? "");
              })
            );

            if (isValue && !isMetadata) {
              context.report({
                node: statement,
                messageId: "value",
              });
            }
          }
        },
      };
    },
  });
}
