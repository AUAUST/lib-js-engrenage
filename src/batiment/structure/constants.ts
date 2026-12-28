import { freeze } from "@auaust/toolkit/object";

import { environmentMetadataFile } from "#batiment/environments/constants";
import {
  domainMetadataFile,
  namespaceMetadataFile,
  workspaceMetadataFile,
} from "#batiment/scopes/constants";
import type { ImportCategory, ImportRelation } from "#batiment/structure/types";
import type { Directory, File } from "#types";

export const fallbackLayer = "*";

/**
 * The project root, as a root-relative directory.
 */
export const projectRoot = "." satisfies Directory;

/**
 * Empty file that only makes Git keep the directory holding it.
 */
export const directoryPlaceholder = ".gitkeep" satisfies File;

/**
 * Names of the files that only describe or keep the directory holding them,
 * whatever it contains.
 */
export const structureFiles: ReadonlySet<File> = new Set([
  domainMetadataFile,
  environmentMetadataFile,
  namespaceMetadataFile,
  workspaceMetadataFile,
  directoryPlaceholder,
]);

export const importRelations = freeze({
  "own-roles": "its own roles and files, excluding its index and entry",
  "global-roles": "the global roles of the top-level namespace root",
  "ancestor-roles": "the roles of its ancestor domains, as a sub-domain",
  "sub-domain": "the target's index and public roles, through its nearest sub-domain's surface",
  "lower-layer": "the target's index and public roles, through a domain in a lower layer",
  "peer": "the target's index and public roles, through a peer domain (same layer, unless isolated)",
  "root-entry": "any public surface, from the top-level namespace root file",
  "scope": "another scope, only by package name through a declared dependency, onto a subpath it exports",
} as const satisfies Record<ImportRelation, string>);

export const importCategories = freeze({
  "public-entries": "the package name and its subpaths",
  "dist-artefacts": "the build output",
} as const satisfies Record<ImportCategory, string>);
