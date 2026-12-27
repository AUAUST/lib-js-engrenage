import { extname } from "node:path";

import type { Rule } from "eslint";

import { find } from "@auaust/toolkit/array";
import { endsWith, startsWith } from "@auaust/toolkit/string";

import { respellSource } from "#batiment/typescript/lint/utils/respellSource.ts";
import { visitImportSources } from "#batiment/typescript/utils/visitImportSources.ts";
import type { ResolvedSpecifier } from "#batiment/structure";
import type { LintHost } from "#batiment/typescript/lint/ports";

type AliasSpecifier = Extract<ResolvedSpecifier, { kind: "alias" }>;

const description = "A `#` specifier names the module file it imports, extension included, since an `imports` pattern maps it to its target without trying extensions, and names a barrel or a file a role names by its exact `imports` key wherever one exists.";

function isPatternAlias({ key, target }: { key: string; target: string }) {
  return endsWith(key, "*") && endsWith(target, "*");
}

function spellModuleFile(
  specifier: string,
  resolved: AliasSpecifier,
): string | undefined {
  const { path, expanded } = resolved;

  if (path === expanded) {
    return;
  }

  if (startsWith(path, expanded)) {
    return `${specifier}${path.slice(expanded.length)}`;
  }

  const extension = extname(expanded);

  const stem = expanded.slice(0, expanded.length - extension.length);

  return extension !== "" &&
    endsWith(specifier, extension) &&
    startsWith(path, stem)
    ? `${specifier.slice(0, specifier.length - extension.length)}${path.slice(stem.length)}`
    : undefined;
}

function spellExactKey(
  specifier: string,
  resolved: AliasSpecifier,
  resolveImport: (specifier: string) => ResolvedSpecifier | undefined,
): string | undefined {
  const candidates = [
    specifier.slice(0, specifier.lastIndexOf("/")),
    specifier.slice(0, specifier.length - extname(specifier).length),
  ];

  return find(candidates, (key) => {
    const exact = resolveImport(key);

    return (
      key !== specifier &&
      exact?.kind === "alias" &&
      exact.alias.key === key &&
      exact.path === resolved.path
    );
  });
}

export function importExtensions({ resolveImport }: LintHost): Rule.RuleModule {
  return {
    meta: {
      type: "problem",
      fixable: "code",
      docs: {
        description,
      },
      messages: {
        missingExtension: "Import `{{fixed}}`: an `imports` pattern adds no extension to `{{specifier}}`.",
        exactKey: "Import `{{fixed}}`: the `imports` key naming `{{specifier}}` exactly.",
      },
      schema: [],
    },
    create(context) {
      return visitImportSources((node, specifier, literal) => {
        if (!startsWith(specifier, "#")) {
          return;
        }

        const resolved = resolveImport(specifier, context.filename);

        if (resolved?.kind !== "alias" || !isPatternAlias(resolved.alias)) {
          return;
        }

        const extended = spellModuleFile(specifier, resolved);

        const exact = extended === undefined
          ? spellExactKey(specifier, resolved, (key) => {
              return resolveImport(key, context.filename);
            })
          : undefined;

        const fixed = extended ?? exact;

        if (fixed === undefined) {
          return;
        }

        context.report({
          node: literal,
          messageId: extended === undefined ? "exactKey" : "missingExtension",
          data: { specifier, fixed },
          fix: respellSource(literal, fixed),
        });
      });
    },
  };
}
