import { posix } from "node:path";

import type { InferOutput } from "valibot";

import { sort } from "@auaust/toolkit/array";
import { isError } from "@auaust/toolkit/error";
import { freeze, mapValues } from "@auaust/toolkit/object";

import { filesIn, toPosixPath, type ReadableFilesystem } from "#batiment/files";
import { namespaceMetadataSchema, type DomainContract } from "#batiment/scopes";
import {
  domainMetadataFile,
  namespaceMetadataFile,
} from "#batiment/scopes/constants";
import { projectRoot } from "#batiment/structure/constants";
import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import type { StructureDiagnostic } from "#batiment/report";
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
    purpose,
    debt,
    layers,
    relation,
    children,
    qualified,
    roles,
  }: Omit<InferOutput<typeof namespaceMetadataSchema>, "$schema">,
  file: File,
): StructureMetadata {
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
      specifier: undefined,
      exports: undefined,
      internals: undefined,
      collects: undefined,
      publicRoles: undefined,
      public: undefined,
    },
    contributed: {},
    files: [file],
  };
}

function parseFileMetadata(
  text: string,
  directory: Directory,
  file: File,
  domainContract: DomainContract,
): StructureMetadata {
  const content = parseJson(text, file);
  const match = posix.relative(toPosixPath(directory), file);
  const path = posix.dirname(match);

  if (posix.basename(match) === namespaceMetadataFile) {
    return createNamespaceMetadata(
      directory,
      path,
      validate(namespaceMetadataSchema, content, file),
      file,
    );
  }

  const {
    declared,
    contributed,
  } = domainContract.resolveMetadata(content, file);

  const {
    purpose,
    debt,
    specifier,
    exports,
    internals,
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
      roles: undefined,
      specifier: locate(specifier, file),
      exports: locate(exports, file),
      internals: locate(internals, file),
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
  domainContract: DomainContract,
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
    return parseFileMetadata(text, directory, file, domainContract);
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
      message: `${sibling.files.join(", ")} and ${metadata.files.join(", ")} share one directory; keeping ${kept.files.join(", ")}`,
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
  domainContract,
}: {
  namespace: string;
  filesystem: ReadableFilesystem;
  dirs: Directories;
  domainContract: DomainContract;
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

  for (const directory of dirs.filter((dir) => dir !== projectRoot)) {
    const matches = await filesystem.glob(
      filesIn(
        toPosixPath(directory),
        `**/{${namespaceMetadataFile},${domainMetadataFile}}`,
      ),
    );

    const read = await Promise.all(
      matches.map((file) => {
        return readFileMetadata(filesystem, directory, file, domainContract);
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
          message: `${located.files.join(", ")} describes an environment root, which is a namespace; ignoring it`,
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
    metadata: freeze(resolved.map((metadata) => freeze(metadata))),
    diagnostics: freeze(diagnostics),
  });
}
