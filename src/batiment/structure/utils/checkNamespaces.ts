import { includes, last } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import {
  entryRoleName,
  executableRoleName,
  indexRoleName,
} from "#batiment/roles/constants";
import { crossesScopes } from "#batiment/structure/utils/crossesScopes.ts";
import { getImportCategory } from "#batiment/structure/utils/getImportCategory.ts";
import { getLineageDirectory } from "#batiment/structure/utils/getLineageDirectory.ts";
import type {
  BoundaryViolation,
  Entity,
  ImportEdge,
  ImportGrants,
} from "#batiment/structure/types";

function isRootFile(
  { namespace, lineage, path, role }: Entity,
  elements: ImportGrants["elements"],
): boolean {
  const directory = getLineageDirectory(lineage);

  return (
    namespace !== undefined &&
    includes(elements, namespace) &&
    directory !== undefined &&
    last(lineage) === directory &&
    directory.path === path &&
    (role === indexRoleName || role === entryRoleName)
  );
}

function checkDirectories(
  { importer, target }: ImportEdge,
  directories: ImportGrants["directories"],
): BoundaryViolation | undefined {
  if (importer?.namespace === undefined || target?.namespace === undefined) {
    return;
  }

  const reached = directories[importer.namespace]?.[target.namespace];
  const directory = getLineageDirectory(target.lineage);

  return reached === undefined ||
    directory === undefined ||
    includes(reached, directory.path)
    ? undefined
    : freeze({
        cause: "namespaceDirectory",
        boundary: directory,
        fix: undefined,
        directories: reached,
      });
}

export function checkNamespaces(
  edge: ImportEdge,
  { namespaces, directories, elements, entries }: ImportGrants,
): BoundaryViolation | undefined {
  const { importer, target } = edge;

  if (importer === undefined || crossesScopes(edge)) {
    return;
  }

  const isOwnExecutable = (
    target !== undefined &&
    importer.role === executableRoleName &&
    importer.namespace === target.namespace &&
    importer.path === target.path
  );

  if (
    target !== undefined &&
    isRootFile(target, elements) &&
    !isOwnExecutable
  ) {
    return freeze({
      cause: "rootEntry",
      boundary: undefined,
      fix: undefined,
    });
  }

  const category = getImportCategory(edge, entries);

  if (
    category !== undefined &&
    importer.namespace !== undefined &&
    includes(namespaces[importer.namespace], category) === true
  ) {
    return freeze({
      cause: "namespace",
      boundary: undefined,
      fix: undefined,
      category,
    });
  }

  return checkDirectories(edge, directories);
}
