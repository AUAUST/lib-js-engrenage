import type { GenericSchema } from "valibot";

import { declareObject, renderOptionPath } from "@auaust/nexus/options";
import { freeze } from "@auaust/toolkit/object";

import {
  loadMemberFields,
  type FieldOwner,
  type LanguageRegistry,
} from "#batiment/languages";
import { declareRoleContractEntries } from "#batiment/roles/config/declarers/declareRoleContractEntries.ts";
import { roleSchema } from "#batiment/roles/config/schemas/roleSchema.ts";
import {
  validate,
  type FindingReporter,
  type OptionPlacement,
} from "#foundation/options";
import type { RoleContract } from "#batiment/roles/apis";
import type { ResolvedRoleFields, Role } from "#batiment/roles/types";

/**
 * Loads the role contract: batiment's own options and the role fields among
 * `contributions`, whose findings `report` receives.
 *
 * @throws {Error} When a field takes the name of an option batiment declares.
 */
export async function loadRoleContract(
  contributions: LanguageRegistry["fields"],
  report: FindingReporter,
): Promise<RoleContract> {
  const fields = await loadMemberFields({
    member: "role",
    contributions,
    declared: roleSchema.entries,
    report,
  });

  // @debt contributed fields are typed by their owners' `Batiment.RoleFields` augmentations, which no check ties to the declarations they load
  const schema = declareObject({
    ...declareRoleContractEntries((): GenericSchema<Role> => schema),
    ...fields.declarations,
  }).schema as GenericSchema<Role>;

  function resolve(role: Role, placement: OptionPlacement) {
    const valid = validate(schema, role, renderOptionPath(placement.path));

    return {
      declared: roleSchema.resolve(valid, { ...placement, context: undefined }),
      fields: {
        ...fields.resolveSet(valid, placement),
        ...fields.resolveUnset(valid, placement),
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
