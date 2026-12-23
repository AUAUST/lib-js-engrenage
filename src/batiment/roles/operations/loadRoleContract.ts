import type { GenericSchema } from "valibot";

import { freeze, fromEntries, hasOwn, mapValues } from "@auaust/toolkit/object";

import { declareRoleContractEntries } from "#batiment/roles/config/declarers/declareRoleContractEntries.ts";
import { roleSchema } from "#batiment/roles/config/schemas/roleSchema.ts";
import {
  declareObject,
  validate,
  type Declaration,
  type WarningContext,
} from "#foundation/options";
import type { LanguageRegistry } from "#batiment/languages";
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
  const contributed = contributions.filter(({ entry }) => {
    return entry.member === "role";
  });

  for (const { entry, extension } of contributed) {
    if (hasOwn(roleSchema.entries, entry.name)) {
      throw new Error(
        `${extension.name} contributes the role field "${entry.name}", which batiment declares`,
      );
    }
  }

  const fields: Readonly<
    Record<string, Declaration<unknown, unknown, WarningContext>>
  > = fromEntries(
    await Promise.all(
      contributed.map(async ({ entry }) => {
        return [entry.name, await entry.load()] as const;
      }),
    ),
  );

  // @debt contributed fields are typed by their owners' `Batiment.RoleFields` augmentations, which no check ties to the declarations they load
  const schema = declareObject({
    ...declareRoleContractEntries((): GenericSchema<Role> => schema),
    ...fields,
  }).schema as GenericSchema<Role>;

  function resolve(role: Role, path: string) {
    const valid = validate(schema, role, path);

    const resolved = mapValues(fields, (declaration, name) => {
      return declaration.resolve(
        Reflect.get(valid, name),
        context,
        `${path}.${name}`,
      );
    });

    return {
      declared: roleSchema.resolve(valid, undefined, path),
      fields: resolved as ResolvedRoleFields,
    };
  }

  return freeze({ schema, resolve });
}
