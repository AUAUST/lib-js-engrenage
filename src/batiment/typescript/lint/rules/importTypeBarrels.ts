import { posix } from "node:path";

import type { Rule } from "eslint";

import { isNotString } from "@auaust/toolkit";
import { join } from "@auaust/toolkit/array";
import { split, startsWith } from "@auaust/toolkit/string";

import { indexRoleName } from "#batiment/roles/constants";
import { holdsPath } from "#batiment/typescript/lint/utils/holdsPath.ts";
import { respellSource } from "#batiment/typescript/lint/utils/respellSource.ts";
import { toProjectPath } from "#batiment/typescript/lint/utils/toProjectPath.ts";
import type { EntityIndex, ResolvedSpecifier } from "#batiment/structure";
import type { LintHost } from "#batiment/typescript/lint/ports";
import type { File } from "#types";

const description = "An import of a module in a type-only role's directory or its subdirectories names the role's barrel by its exact `imports` key, so imports from one role merge into one, unless the importer lies in that directory.";

function spellBarrelKey(
  specifier: string,
  importer: File,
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

  if (!isTypeModule || holdsPath(module.path, importer)) {
    return;
  }

  const depth = split(posix.relative(module.path, resolved.path), "/").length;

  const key = join(split(specifier, "/").slice(0, -depth), "/");

  const barrel = resolveImport(key);

  return barrel?.kind === "alias" &&
    barrel.alias.key === key &&
    posix.dirname(barrel.path) === module.path &&
    entities.entityOf(barrel.path)?.fileRole === indexRoleName
    ? key
    : undefined;
}

export function importTypeBarrels({
  entities,
  resolveImport,
  root,
}: LintHost): Rule.RuleModule {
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

          if (isNotString(specifier) || !startsWith(specifier, "#")) {
            return;
          }

          const fixed = spellBarrelKey(
            specifier,
            toProjectPath(root, context.filename),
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
            fix: respellSource(source, fixed),
          });
        },
      };
    },
  };
}
