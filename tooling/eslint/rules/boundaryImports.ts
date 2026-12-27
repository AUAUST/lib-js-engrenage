import { some } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import { visitImportSources } from "#batiment/typescript";
import type { RuleModule } from "#tools/eslint";

interface BoundaryOptions {
  boundary: string;
  imports: readonly string[];
}

export const boundaryImports: RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "A boundary's files import only the modules its list names, and those below them.",
    },
    messages: {
      unlisted: "The `{{boundary}}` boundary does not list `{{specifier}}` among its imports: do without it, or weigh listing it in `eslint.config.ts`.",
    },
    schema: [
      {
        type: "object",
        properties: {
          boundary: {
            type: "string",
          },
          imports: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: ["boundary", "imports"],
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    // @debt the cast restates the schema above, which nothing checks against `BoundaryOptions`
    const [{ boundary, imports }] = context.options as [BoundaryOptions];

    return visitImportSources((node, specifier) => {
      const isListed = some(imports, (listed) => {
        return specifier === listed || startsWith(specifier, `${listed}/`);
      });

      if (!isListed) {
        context.report({
          node,
          messageId: "unlisted",
          data: { boundary, specifier },
        });
      }
    });
  },
};
