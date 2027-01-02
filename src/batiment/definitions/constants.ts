import { object } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze, omit } from "@auaust/toolkit/object";

import { environmentPresetFields } from "#batiment/environments/constants";
import { namespaceKindFields } from "#batiment/scopes/constants";
import type { EnvironmentPreset } from "#batiment/environments";
import type { NamespaceKind } from "#batiment/scopes";

/**
 * Subpath of a package, without `./`, whose default export states its structure
 * definitions, each slot's under the slot's name.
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

/**
 * The slots structure definitions enter by, open to listed packages.
 */
export const definitionSlots = freeze({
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
});
