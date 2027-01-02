import {
  object,
  optional,
  pipe,
  transform,
  unknown,
  type GenericSchema,
} from "valibot";

import { map } from "@auaust/toolkit/array";
import { mapValues, record } from "@auaust/toolkit/object";

import { declareRoleContractEntries, type Role } from "#batiment/roles";

/**
 * Creates the form of a role knowing batiment's own fields and `contributed`
 * ones, nested roles included, and leaving out any other.
 */
export function createRoleForm(
  contributed: readonly string[],
): GenericSchema<Role> {
  const fields = record(
    map(contributed, (name) => {
      return [
        name,
        optional(pipe(unknown(), transform(structuredClone))),
      ] as const;
    }),
  );

  const declarations = declareRoleContractEntries(
    (): GenericSchema<Role> => form,
  );

  // @debt contributed fields are typed by their owners' `Batiment.RoleFields` augmentations, and their values checked only by the role contract
  const form = object({
    ...mapValues(declarations, ({ schema }) => schema),
    ...fields,
  }) as GenericSchema<Role>;

  return form;
}
