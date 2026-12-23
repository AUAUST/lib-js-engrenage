import { freeze } from "@auaust/toolkit/object";

import { resolveEffectCeilings } from "#batiment/effects";
import { roleContractDefaults } from "#batiment/roles/constants";
import { listStaticFileGlobs } from "#batiment/roles/utils/listStaticFileGlobs.ts";
import type {
  ResolvedRoleOptions,
  RoleDefinition,
} from "#batiment/roles/types";

/**
 * Completes batiment's own options of the role registered as `name`.
 *
 * @throws {Error} When two of them conflict.
 */
export function completeRole(
  name: string,
  definition: Partial<RoleDefinition>,
  { published }: { published: boolean },
): ResolvedRoleOptions {
  const typeOnly = definition.typeOnly ?? roleContractDefaults.typeOnly;

  const index = definition.index ?? roleContractDefaults.index;

  if (
    definition.surface === "modules" &&
    (definition.file !== undefined || index !== false)
  ) {
    throw new Error(
      `The role ${name} sets \`surface\` "modules" with \`file\` or \`index\`: only a directory role without its own barrel exposes its modules directly`,
    );
  }

  const visible = definition.public ?? roleContractDefaults.public;

  if (definition.surface !== undefined && !visible) {
    throw new Error(
      `The role ${name} sets \`surface\` but resolves \`public\` false: only a public role's modules are reached outside their domain, so only a public role takes a surface`,
    );
  }

  const surface = (
    definition.surface ??
    (visible && !published && definition.file === undefined && index === false
      ? "modules"
      : "barrel")
  );

  const subpath = definition.subpath ?? roleContractDefaults.subpath;

  if (subpath !== false && listStaticFileGlobs(definition.file).length === 0) {
    if (index === false) {
      throw new Error(
        `The role ${name} sets \`subpath\` without static \`file\` names or globs or \`index\`: only files at a domain's root or a role's barrel take a subpath`,
      );
    }

    if (index === "root" && subpath === true) {
      throw new Error(
        `The role ${name} sets \`subpath\` true with \`index\` "root": a domain's role directory has no barrel to expose; set \`subpath\` "root"`,
      );
    }
  }

  if (subpath !== false && !visible) {
    throw new Error(
      `The role ${name} sets \`subpath\` but is not public: a package subpath is a public import`,
    );
  }

  const optIn = definition.optIn ?? roleContractDefaults.optIn;

  return freeze({
    file: definition.file,
    companions: definition.companions,
    accepts: definition.accepts,
    roles: definition.roles,
    categories: definition.categories,
    purpose: definition.purpose,
    debt: definition.debt,
    effects: resolveEffectCeilings(definition.effects),
    nesting: definition.nesting ?? roleContractDefaults.nesting,
    index,
    public: visible,
    subpath,
    collected: definition.collected ?? roleContractDefaults.collected,
    surface,
    discovered: definition.discovered ?? roleContractDefaults.discovered,
    optIn,
    strict: definition.strict ?? roleContractDefaults.strict,
    typeOnly,
    stateful: definition.stateful ?? roleContractDefaults.stateful,
    unique: definition.unique ?? roleContractDefaults.unique,
    required: definition.required ?? roleContractDefaults.required,
  });
}
