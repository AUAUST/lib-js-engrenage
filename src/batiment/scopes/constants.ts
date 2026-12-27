import {
  array,
  boolean,
  object,
  optional,
  picklist,
  record,
  string,
} from "valibot";

import { freeze } from "@auaust/toolkit/object";

export const rootScope = ".";

export const workspaceMetadataFile = ".workspace.json";

export const namespaceMetadataFile = ".namespace.json";

export const domainMetadataFile = ".domain.json";

export const namespaceKindFields = freeze({
  name: string(),
  level: picklist(freeze(["foreign", "described", "enforced"] as const)),
  structure: optional(picklist(freeze(["domains", "roles"] as const))),
  layout: optional(string()),
  code: optional(picklist(freeze(["published", "private"] as const))),
  imports: optional(
    record(string(), picklist(freeze(["whole", "surface"] as const))),
  ),
  inward: optional(picklist(freeze(["open", "surface", "sealed"] as const))),
  entries: optional(boolean()),
  variants: optional(
    array(
      object({
        name: string(),
        marker: string(),
        against: array(picklist(freeze(["source", "dist"] as const))),
        through: picklist(
          freeze(["public-entries", "internal-aliases"] as const),
        ),
      }),
    ),
  ),
});
