import { posix } from "node:path";

import { isString } from "@auaust/toolkit";

import { indexRoleName } from "#batiment/roles/constants.ts";
import { isWithin, resolve } from "#foundation/filesystem";
import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import type { EntityIndex, ResolvedSpecifier } from "#batiment/structure";

const description = "An import of a module in a type-only role's directory or its subdirectories names the role's barrel by its exact `imports` key, so imports from one role merge into one, unless the importer lies in that directory.";

function spellBarrelKey(
  specifier: string,
  { importer, root }: { importer: string; root: string },
  {
    entities,
    resolveImport,
  }: {
    entities: EntityIndex;
    resolveImport(specifier: string): ResolvedSpecifier | undefined;
  },
): string | undefined {
  const resolved = resolveImport(specifier);

  if (resolved?.kind !== "alias") {
    return;
  }

  const module = entities.entityOf(resolved.path);

  const isTypeModule = (
    module?.kind === "role" &&
    module.contract?.typeOnly === true &&
    module.fileRole !== indexRoleName
  );

  if (!isTypeModule || isWithin(resolve(root, module.path), importer)) {
    return;
  }

  const depth = posix.relative(module.path, resolved.path).split("/").length;

  const key = specifier.split("/").slice(0, -depth).join("/");

  const barrel = resolveImport(key);

  return barrel?.kind === "alias" &&
    barrel.alias.key === key &&
    posix.dirname(barrel.path) === module.path &&
    entities.entityOf(barrel.path)?.fileRole === indexRoleName
    ? key
    : undefined;
}

export default defineConvention({
  sections: {
    entities: "entities",
    resolveImport: "importResolver",
  },
  rule: ({ entities, resolveImport }, { root }) => {
    return {
      meta: {
        type: "suggestion",
        fixable: "code",
        docs: {
          description,
        },
        messages: {
          barrel: "Import `{{fixed}}`: the barrel of the type-only role holding `{{specifier}}`.",
        },
        schema: [],
      },
      create(context) {
        return {
          ImportDeclaration({ source }) {
            const specifier = source.value;

            if (!isString(specifier) || !specifier.startsWith("#")) {
              return;
            }

            const fixed = spellBarrelKey(
              specifier,
              {
                importer: context.filename,
                root,
              },
              {
                entities,
                resolveImport(candidate) {
                  return resolveImport(candidate, context.filename);
                },
              },
            );

            if (fixed === undefined) {
              return;
            }

            context.report({
              node: source,
              messageId: "barrel",
              data: { specifier, fixed },
              fix(fixer) {
                const quote = source.raw?.[0] ?? '"';

                return fixer.replaceText(source, `${quote}${fixed}${quote}`);
              },
            });
          },
        };
      },
    };
  },
});
