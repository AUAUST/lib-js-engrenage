import { posix } from "node:path";

import { freeze, isError } from "@auaust/toolkit";
import { filter, join, map, sort } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { mapValues } from "@auaust/toolkit/object";

import { filesIn, toPosixPath, type ReadableFilesystem } from "#batiment/files";
import {
  domainMetadataFile,
  namespaceMetadataFile,
} from "#batiment/scopes/constants";
import { projectRoot } from "#batiment/structure/constants";
import { parseJson } from "#foundation/json";
import type { StructureDiagnostic } from "#batiment/report";
import type { StructureContract } from "#batiment/scopes";
import type { MetadataField, StructureMetadata } from "#batiment/structure";
import type { Directories, Directory, File } from "#types";

const namespaceRoot = ".";

type Finding = Pick<StructureDiagnostic, "code" | "message" | "files">;

function locate<Value>(
  value: Value | undefined,
  file: File,
): MetadataField<Value> | undefined {
  return value === undefined ? undefined : freeze({ value, file });
}

function createNamespaceMetadata(
  directory: Directory,
  path: Directory,
  {
    declared,
    contributed,
  }: ReturnType<StructureContract["namespace"]["resolveMetadata"]>,
  file: File,
): StructureMetadata {
  const {
    purpose,
    debt,
    layers,
    relation,
    children,
    qualified,
    roles,
  } = declared;

  return {
    directory,
    path,
    kind: "namespace",
    fields: {
      purpose: locate(purpose, file),
      debt: locate(debt, file),
      layers: locate(layers, file),
      relation: locate(relation, file),
      children: locate(children, file),
      qualified: locate(qualified, file),
      roles: locate(roles, file),
      collects: undefined,
      publicRoles: undefined,
      public: undefined,
    },
    contributed: mapValues(contributed, (value) => freeze({ value, file })),
    files: [file],
  };
}

function parseFileMetadata(
  text: string,
  directory: Directory,
  file: File,
  structureContract: StructureContract,
): StructureMetadata {
  const content = parseJson(text, file);
  const match = posix.relative(toPosixPath(directory), file);
  const path = posix.dirname(match);

  if (posix.basename(match) === namespaceMetadataFile) {
    return createNamespaceMetadata(
      directory,
      path,
      structureContract.namespace.resolveMetadata(content, file),
      file,
    );
  }

  const {
    declared,
    contributed,
  } = structureContract.domain.resolveMetadata(content, file);

  const {
    purpose,
    debt,
    roles,
    collects,
    publicRoles,
    public: isPublic,
  } = declared;

  return {
    directory,
    path,
    kind: "domain",
    fields: {
      purpose: locate(purpose, file),
      debt: locate(debt, file),
      layers: undefined,
      relation: undefined,
      children: undefined,
      qualified: undefined,
      roles: locate(roles, file),
      collects: locate(collects, file),
      publicRoles: locate(publicRoles, file),
      public: locate(isPublic, file),
    },
    contributed: mapValues(contributed, (value) => freeze({ value, file })),
    files: [file],
  };
}

async function readFileMetadata(
  filesystem: ReadableFilesystem,
  directory: Directory,
  file: File,
  structureContract: StructureContract,
): Promise<StructureMetadata | Finding> {
  const text = await filesystem.read(file);

  if (text === undefined) {
    return {
      code: "unreadable-metafile",
      message: `${file} was listed but cannot be read; ignoring it`,
      files: [file],
    };
  }

  try {
    return parseFileMetadata(text, directory, file, structureContract);
  } catch (error) {
    if (!isError(error)) {
      throw error;
    }

    return {
      code: "invalid-metafile",
      message: `${file} is ignored: ${error.message}`,
      files: [file],
    };
  }
}

function groupByDirectory(
  read: readonly StructureMetadata[],
  report: (diagnostic: Finding) => void,
): StructureMetadata[] {
  const inDirectory = new Map<Directory, StructureMetadata>();

  for (const metadata of read) {
    const sibling = inDirectory.get(metadata.path);

    if (sibling === undefined) {
      inDirectory.set(metadata.path, metadata);

      continue;
    }

    const kept = sibling.kind === "domain" ? sibling : metadata;

    report({
      code: "shared-metafile-directory",
      message: `${join(sibling.files, ", ")} and ${join(metadata.files, ", ")} share one directory; keeping ${join(kept.files, ", ")}`,
      files: [...sibling.files, ...metadata.files],
    });

    inDirectory.set(metadata.path, kept);
  }

  return [...inDirectory.values()];
}

export async function readStructureMetadata({
  namespace,
  filesystem,
  dirs,
  structureContract,
}: {
  namespace: string;
  filesystem: ReadableFilesystem;
  dirs: Directories;
  structureContract: StructureContract;
}): Promise<{
  readonly metadata: readonly StructureMetadata[];
  readonly diagnostics: readonly StructureDiagnostic[];
}> {
  const metadata: StructureMetadata[] = [];
  const diagnostics: StructureDiagnostic[] = [];

  function report(finding: Finding) {
    diagnostics.push(
      freeze({
        severity: "error",
        blocking: true,
        namespace,
        ...finding,
        files: freeze(finding.files),
      }),
    );
  }

  for (const directory of filter(dirs, (dir) => dir !== projectRoot)) {
    const matches = await filesystem.glob(
      filesIn(
        toPosixPath(directory),
        `**/{${namespaceMetadataFile},${domainMetadataFile}}`,
      ),
    );

    const read = await awaitAll(
      map(matches, (file) => {
        return readFileMetadata(filesystem, directory, file, structureContract);
      }),
    );

    const parsed: StructureMetadata[] = [];

    for (const result of read) {
      if ("code" in result) {
        report(result);
      } else {
        parsed.push(result);
      }
    }

    const grouped = groupByDirectory(parsed, report);

    for (const located of grouped) {
      if (located.kind === "domain" && located.path === namespaceRoot) {
        report({
          code: "domain-metafile-at-root",
          message: `${join(located.files, ", ")} describes an environment root, which is a namespace; ignoring it`,
          files: located.files,
        });

        continue;
      }

      metadata.push(located);
    }
  }

  const resolved = sort(metadata, (left, right) => {
    return (
      left.directory.localeCompare(right.directory) ||
      left.path.localeCompare(right.path)
    );
  });

  return freeze({
    metadata: freeze(map(resolved, (metadata) => freeze(metadata))),
    diagnostics: freeze(diagnostics),
  });
}
