import { array, custom, object, optional, record, string } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { isFunction, isPlainObject } from "@auaust/toolkit";
import { freeze } from "@auaust/toolkit/object";

import { environmentMetadataFile } from "#batiment/environments/constants";
import {
  domainMetadataFile,
  namespaceMetadataFile,
  workspaceMetadataFile,
} from "#batiment/scopes/constants";
import { engrenage } from "#constants";
import type { IntegrationEntry } from "#tools/vscode/ports";
import type { Settings } from "#tools/vscode/types";
import type { File } from "#types";

/**
 * Workspace file recommending VS Code extensions, which sync fills.
 */
export const extensionsFile = ".vscode/extensions.json" satisfies File;

/**
 * Workspace file of VS Code settings, which sync fills.
 */
export const settingsFile = ".vscode/settings.json" satisfies File;

/**
 * JSON schema VS Code validates each structure metadata file with.
 */
export const metadataSchemas = freeze([
  {
    file: namespaceMetadataFile,
    schema: `${engrenage}/schemas/namespace.schema.json`,
  },
  {
    file: domainMetadataFile,
    schema: `${engrenage}/schemas/domain.schema.json`,
  },
  {
    file: environmentMetadataFile,
    schema: `${engrenage}/schemas/environment.schema.json`,
  },
  {
    file: workspaceMetadataFile,
    schema: `${engrenage}/schemas/workspace.schema.json`,
  },
] as const);

/**
 * Shape of each entry contributed to the `vscode.integrations` slot.
 */
export const integrationEntry: StandardSchemaV1<
  unknown,
  IntegrationEntry
> = object({
  name: string(),
  requires: optional(array(string())),
  settings: optional(
    custom<Settings>(isPlainObject, "Expected settings by key"),
  ),
  derived: optional(
    object({
      load: custom<NonNullable<IntegrationEntry["derived"]>["load"]>(
        isFunction,
        "Expected a load function",
      ),
    }),
  ),
  identifiers: optional(record(string(), string())),
  extensions: optional(array(string())),
});
