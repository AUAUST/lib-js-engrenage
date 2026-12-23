import type { GenericSchema } from "valibot";

import { freeze } from "@auaust/toolkit/object";

import {
  loadMemberFields,
  type FieldOwner,
  type LanguageRegistry,
} from "#batiment/languages";
import { declareRoleContractEntries } from "#batiment/roles/config/declarers/declareRoleContractEntries.ts";
import { roleSchema } from "#batiment/roles/config/schemas/roleSchema.ts";
import {
  declareObject,
  validate,
  type WarningContext,
} from "#foundation/options";
import type { RoleContract } from "#batiment/roles/apis";
import type { ResolvedRoleFields, Role } from "#batiment/roles/types";

/**
 * Loads the role contract: batiment's own options and the role fields among
 * `contributions`, which resolve with `context`.
 *
 * @throws {Error} When a field takes the name of an option batiment declares.
 */
export async function loadRoleContract(
  contributions: LanguageRegistry["fields"],
  context: WarningContext,
): Promise<RoleContract> {
  const fields = await loadMemberFields({
    member: "role",
    contributions,
    declared: roleSchema.entries,
    context,
  });

  // @debt contributed fields are typed by their owners' `Batiment.RoleFields` augmentations, which no check ties to the declarations they load
  const schema = declareObject({
    ...declareRoleContractEntries((): GenericSchema<Role> => schema),
    ...fields.declarations,
  }).schema as GenericSchema<Role>;

  function resolve(role: Role, path: string) {
    const valid = validate(schema, role, path);

    return {
      declared: roleSchema.resolve(valid, undefined, path),
      fields: {
        ...fields.resolveSet(valid, path),
        ...fields.resolveUnset(valid, path),
      },
    };
  }

  return freeze({
    schema,
    resolve,
    complete(values: Readonly<Record<string, unknown>>, role: FieldOwner) {
      return fields.complete(values, role) as ResolvedRoleFields;
    },
    print: fields.print,
  });
}
