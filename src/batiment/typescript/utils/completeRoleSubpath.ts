import { listStaticFileGlobs } from "#batiment/roles";
import type { FieldOwner } from "#batiment/languages";
import type { RoleSubpath } from "#batiment/typescript/types";

/**
 * Checks that a role exposed as a package subpath is public and has files
 * or a barrel to expose.
 *
 * @throws {Error} When it does not.
 */
export function completeRoleSubpath(
  subpath: RoleSubpath["value"],
  { name, options: { file, index, public: visible } }: FieldOwner,
): RoleSubpath["value"] {
  if (subpath === false) {
    return subpath;
  }

  if (listStaticFileGlobs(file).length === 0) {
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

  if (!visible) {
    throw new Error(
      `The role ${name} sets \`subpath\` but is not public: a package subpath is a public import`,
    );
  }

  return subpath;
}
