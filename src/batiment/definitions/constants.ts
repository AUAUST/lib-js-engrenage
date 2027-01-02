import {
  array,
  check,
  looseObject,
  object,
  optional,
  picklist,
  pipe,
  string,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze, omit } from "@auaust/toolkit/object";

import { environmentPresetFields } from "#batiment/environments/constants";
import { namespaceKindFields } from "#batiment/scopes/constants";
import type {
  LayoutDefinitionEntry,
  NamespacePlacementEntry,
  RoleDefinitionEntry,
} from "#batiment/definitions/ports";
import type { EnvironmentPreset } from "#batiment/environments";
import type { NamespaceKind } from "#batiment/scopes";

/**
 * Subpath of a package, without `./`, whose default export states its structure
 * definitions, each slot's under the slot's key.
 */
export const definitionsPath = "batiment";

const namespaceKindDefinition: StandardSchemaV1<
  unknown,
  Omit<NamespaceKind, "variants">
> = object(omit(namespaceKindFields, "variants"));

const environmentPresetDefinition: StandardSchemaV1<
  unknown,
  EnvironmentPreset
> = object(environmentPresetFields);

// @debt these two forms read only what tells an entry apart, as a constant loads no declared option: `createDefinitionForms` gives the whole ones a package is read by, and the role contract refuses an extension's wrong field once it takes the role
const roleDefinition = looseObject({
  name: string(),
  defaultIn: optional(array(string())),
}) as StandardSchemaV1<unknown, RoleDefinitionEntry>;

const layoutDefinition = looseObject({
  name: string(),
  nature: picklist(freeze(["static", "recursive", "derived"] as const)),
}) as StandardSchemaV1<unknown, LayoutDefinitionEntry>;

const namespacePlacement: StandardSchemaV1<
  unknown,
  NamespacePlacementEntry
> = pipe(
  object({
    name: string(),
    title: string(),
    preset: string(),
    kind: optional(string()),
    dirs: optional(array(string())),
    files: optional(array(string())),
  }),
  check(({ dirs, files }) => {
    return dirs !== undefined || files !== undefined;
  }, "A namespace placement states neither `dirs` nor `files`"),
);

/**
 * The slots structure definitions enter by, open to listed packages.
 */
export const definitionSlots = freeze({
  roleDefinitions: freeze({
    version: "1.0",
    packages: freeze({ path: definitionsPath, key: "roles" }),
    entry: roleDefinition,
  }),
  layoutDefinitions: freeze({
    version: "1.0",
    packages: freeze({ path: definitionsPath, key: "layouts" }),
    entry: layoutDefinition,
  }),
  namespaceKinds: freeze({
    version: "1.0",
    packages: freeze({ path: definitionsPath, key: "namespaceKinds" }),
    entry: namespaceKindDefinition,
  }),
  environmentPresets: freeze({
    version: "1.0",
    packages: freeze({ path: definitionsPath, key: "environmentPresets" }),
    entry: environmentPresetDefinition,
  }),
  namespacePlacements: freeze({
    version: "1.0",
    packages: freeze({ path: definitionsPath, key: "namespaces" }),
    entry: namespacePlacement,
  }),
});
