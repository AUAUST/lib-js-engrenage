import { realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, sep } from "node:path";

import type { Rule } from "eslint";

import { some } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import { constantsRoleName } from "#batiment/roles/constants";
import { isTypeOnlyNode, visitImportSources } from "#batiment/typescript";
import { hasErrorCode } from "#foundation/thrown";
import { defineRoleRule } from "#tools/eslint/utils/defineRoleRule.ts";
import type { File } from "#types";

const unresolvedCodes = [
  "MODULE_NOT_FOUND",
  "ERR_PACKAGE_PATH_NOT_EXPORTED",
  "ERR_PACKAGE_IMPORT_NOT_DEFINED",
];

function resolveSpecifier(from: File, specifier: string): File | undefined {
  try {
    return createRequire(from).resolve(specifier);
  } catch (error) {
    if (some(unresolvedCodes, (code) => hasErrorCode(error, code))) {
      return;
    }

    throw error;
  }
}

export const extensionImports = defineRoleRule({
  description: "An extension imports statically only types, its domain's constants and public constants, and loads only its own domain's modules.",
  messages: {
    staticImport: "An extension imports statically only types, its domain's `constants.ts` and the public constants of other domains or the namespace root; load `{{specifier}}` behind `import()`.",
    foreignImport: "An extension loads only modules of its own domain; `{{specifier}}` is outside it.",
    dynamicSource: "An extension loads only literal specifiers.",
  },
  create(context, _entity, _files, { importOf }) {
    const directory = realpathSync(dirname(context.filename));

    // @debt the constants role is found by its preset name, so a project that renames it may import no other domain's constants
    function isStaticallyAllowed(
      node: Rule.Node,
      specifier: string,
      file: File | undefined,
    ): boolean {
      if (isTypeOnlyNode(node) || file === join(directory, "constants.ts")) {
        return true;
      }

      const { target } = importOf(node, specifier);

      return target?.role === constantsRoleName && target.public;
    }

    function isInside(file: File | undefined): boolean {
      return startsWith(file, `${directory}${sep}`) === true;
    }

    const sources = visitImportSources((node, specifier) => {
      const file = resolveSpecifier(context.filename, specifier);

      if (node.type === "ImportExpression") {
        if (!isInside(file)) {
          context.report({
            node,
            messageId: "foreignImport",
            data: { specifier },
          });
        }

        return;
      }

      if (!isStaticallyAllowed(node, specifier, file)) {
        context.report({
          node,
          messageId: "staticImport",
          data: { specifier },
        });
      }
    });

    return {
      ...sources,
      ImportExpression(node: Rule.Node & { type: "ImportExpression" }) {
        if (node.source.type === "Literal") {
          sources.ImportExpression?.(node);
        } else {
          context.report({ node, messageId: "dynamicSource" });
        }
      },
    };
  },
});
