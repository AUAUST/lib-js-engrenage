import { extname } from "node:path";

import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { visitImportSources } from "#tools/eslint/utils/visitImportSources.ts";
import type { ResolvedSpecifier } from "#batiment/structure/index.ts";

const description = "A `#` specifier names the module file it imports, extension included, since an `imports` pattern maps it to its target without trying extensions.";

function isPatternAlias({ key, target }: { key: string; target: string }) {
  return key.endsWith("*") && target.endsWith("*");
}

function spellModuleFile(
  specifier: string,
  resolved: ResolvedSpecifier | undefined,
): string | undefined {
  if (resolved?.kind !== "alias" || !isPatternAlias(resolved.alias)) {
    return;
  }

  const { path, expanded } = resolved;

  if (path === expanded) {
    return;
  }

  if (path.startsWith(expanded)) {
    return `${specifier}${path.slice(expanded.length)}`;
  }

  const extension = extname(expanded);

  const stem = expanded.slice(0, expanded.length - extension.length);

  return extension !== "" &&
    specifier.endsWith(extension) &&
    path.startsWith(stem)
    ? `${specifier.slice(0, specifier.length - extension.length)}${path.slice(stem.length)}`
    : undefined;
}

export default defineConvention({
  sections: {
    resolveImport: "importResolver",
  },
  rule: ({ resolveImport }) => {
    return {
      meta: {
        type: "problem",
        fixable: "code",
        docs: {
          description,
        },
        messages: {
          missingExtension: "Import `{{fixed}}`: an `imports` pattern adds no extension to `{{specifier}}`.",
        },
        schema: [],
      },
      create(context) {
        return visitImportSources((node, specifier, literal) => {
          if (!specifier.startsWith("#")) {
            return;
          }

          const fixed = spellModuleFile(
            specifier,
            resolveImport(specifier, context.filename),
          );

          if (fixed === undefined) {
            return;
          }

          context.report({
            node: literal,
            messageId: "missingExtension",
            data: { specifier, fixed },
            fix(fixer) {
              const quote = literal.raw?.[0] ?? '"';

              return fixer.replaceText(literal, `${quote}${fixed}${quote}`);
            },
          });
        });
      },
    };
  },
});
