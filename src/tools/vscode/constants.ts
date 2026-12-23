import {
  array,
  function_,
  looseObject,
  optional,
  record,
  string,
  unknown,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze } from "@auaust/toolkit/object";

import { environmentMetadataFile } from "#batiment/environments/constants";
import {
  domainMetadataFile,
  namespaceMetadataFile,
  workspaceMetadataFile,
} from "#batiment/scopes/constants";
import { engrenage } from "#constants";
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

// @debt typed as StandardSchemaV1 to pass batiment/readonly-constants, erasing the validator's output type
/**
 * Shape of each entry contributed to the `vscode.integrations` slot.
 */
export const integrationEntry: StandardSchemaV1 = looseObject({
  name: string(),
  requires: optional(array(string())),
  settings: optional(record(string(), unknown())),
  derived: optional(looseObject({ load: function_() })),
  identifiers: optional(record(string(), string())),
  extensions: optional(array(string())),
});
