import {
  array,
  boolean,
  exactOptional,
  intersect,
  literal,
  object,
  optional,
  record,
  string,
  variant,
  type GenericSchema,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import type {
  LayoutDefinitionEntry,
  RoleDefinitionEntry,
} from "#batiment/definitions/ports";
import type { Role } from "#batiment/roles";

/**
 * Creates the forms of the definitions stating roles, each role read by `role`.
 */
export function createDefinitionForms(role: GenericSchema<Role>): {
  readonly roleDefinitions: StandardSchemaV1<unknown, RoleDefinitionEntry>;
  readonly layoutDefinitions: StandardSchemaV1<unknown, LayoutDefinitionEntry>;
} {
  return {
    roleDefinitions: intersect([
      role,
      object({ defaultIn: optional(array(string())) }),
    ]),
    layoutDefinitions: variant("nature", [
      object({
        nature: literal("static"),
        name: string(),
        entries: record(
          string(),
          object({
            role: exactOptional(string()),
            required: exactOptional(boolean()),
          }),
        ),
      }),
      object({
        nature: literal("recursive"),
        name: string(),
        roles: array(role),
        modules: exactOptional(role),
        node: object({ label: string(), description: string() }),
      }),
      object({
        nature: literal("derived"),
        name: string(),
        from: literal("counterparts"),
      }),
    ]),
  };
}
