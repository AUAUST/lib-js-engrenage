import { join, matchesGlob } from "node:path";

import { assemble } from "@auaust/toolkit/array";
import { defined, entries, freeze, hasOwn, keys } from "@auaust/toolkit/object";

import { assignRoleFiles } from "#batiment/context/operations/assignRoleFiles.ts";
import {
  constrainsFileRole,
  getStructureCardinality,
  groupRoleFiles,
  listNamedFileRoles,
  type StrayFile,
  type StructureNode,
  type StructureOptions,
} from "#batiment/structure";
import type { StructureDomainResolver } from "#batiment/context/apis";
import type { ReadableFilesystem } from "#batiment/files";
import type {
  StructureDiagnostic,
  StructureDiagnosticCode,
} from "#batiment/report";
import type { ResolvedRoles } from "#batiment/roles";
import type { DomainContract } from "#batiment/scopes";
import type { Directory, File } from "#types";

type DomainDeclaration = StructureOptions["domains"][string];

type FieldSources = DomainDeclaration["sources"];

export function createStructureDomainResolver({
  namespace,
  filesystem,
  options,
  group,
  entryFile,
  internals,
  domainContract,
  rolesFor,
  listStrays,
  report,
}: {
  namespace: string;
  filesystem: ReadableFilesystem;
  options: StructureOptions;
  group: boolean;
  entryFile: File | undefined;
  internals: boolean;
  domainContract: DomainContract;
  rolesFor(scopes: readonly string[]): ResolvedRoles;
  listStrays(
    assigned: readonly (readonly [File, string | undefined])[],
  ): readonly StrayFile[];
  report(diagnostic: StructureDiagnostic): void;
}): StructureDomainResolver {
  const { namespaces } = options;
  const domains = entries(options.domains);
  const fieldSources = new Map<Directory, FieldSources>();

  function describe(subpath: string) {
    const directory = subpath.slice(subpath.lastIndexOf("/") + 1);
    const namespace = namespaces[subpath];
    const exact = domains.find(([glob]) => glob === subpath)?.[1];

    const metadata: DomainDeclaration[] = assemble(
      domains
        .filter(([glob]) => {
          return glob !== subpath && matchesGlob(subpath, glob);
        })
        .map(([, declared]) => declared),
      exact !== undefined && [exact],
    );

    return {
      directory,
      namespace,
      exact,
      declared: metadata.at(-1)?.source,
      metadata: metadata.reduce<Partial<DomainDeclaration>>(
        (merged, declared) => {
          return {
            ...merged,
            ...defined({
              specifier: declared.specifier,
              exports: declared.exports,
              purpose: declared.purpose,
              debt: declared.debt,
              internals: declared.internals,
              collects: declared.collects,
              publicRoles: declared.publicRoles,
            }),
            sources: {
              ...merged.sources,
              ...declared.sources,
            },
            ...defined({
              public: declared.public,
            }),
            contributed: {
              ...merged.contributed,
              ...declared.contributed,
            },
          };
        },
        {},
      ),
    };
  }

  async function resolvePublic(
    path: Directory,
    declared: boolean | undefined,
  ): Promise<boolean> {
    const entry = entryFile === undefined ? undefined : join(path, entryFile);

    const exists = entry !== undefined && (await filesystem.exists(entry));

    if (declared === false && exists) {
      report(
        freeze({
          severity: "error",
          code: "private-domain-entry",
          message: `${entry} exists, but its domain is declared \`public: false\`; keeping \`public: false\``,
          blocking: true,
          namespace,
          files: freeze([entry]),
        }),
      );
    }

    return declared ?? exists;
  }

  // @debt builds its diagnostic like `collected-role-not-public` in `resolveNamespaceStructure`; one helper reporting a dropped option with its source would serve both
  function reportDroppedField(
    code: StructureDiagnosticCode,
    message: string,
    source: FieldSources[keyof FieldSources],
  ) {
    report(
      freeze({
        severity: "error",
        code,
        message,
        blocking: true,
        namespace,
        files: freeze(assemble(source?.files)),
        ...defined({ config: source?.config }),
      }),
    );
  }

  function resolveExports(
    path: Directory,
    isPublic: boolean,
    metadata: Partial<DomainDeclaration>,
  ): Pick<StructureNode, "exports"> {
    if (metadata.exports === undefined) {
      return {};
    }

    if (isPublic) {
      return { exports: metadata.exports };
    }

    reportDroppedField(
      "private-domain-exports",
      `${path} declares exports, but only a public domain has a specifier to scope them under; dropping them`,
      metadata.sources?.exports,
    );

    return {};
  }

  async function metadataForDomain(
    path: Directory,
    scopes: readonly string[],
    metadata: Partial<DomainDeclaration>,
  ) {
    const roles = rolesFor(scopes);
    const { roles: contracts } = roles;

    if (metadata.sources !== undefined) {
      fieldSources.set(path, metadata.sources);
    }

    const unknown = (metadata.publicRoles ?? []).filter((role) => {
      return !hasOwn(contracts, role);
    });

    for (const role of unknown) {
      reportDroppedField(
        "unknown-public-role",
        `${path} lists ${role} in its publicRoles, but ${namespace} has no such role there; dropping it`,
        metadata.sources?.publicRoles,
      );
    }

    const publicRoles = (metadata.publicRoles ?? []).filter((role) => {
      return !unknown.includes(role);
    });

    const files = await assignRoleFiles(filesystem, path, roles);

    const strays = listStrays(files);
    const assigned = group ? [] : files;

    const owned = listNamedFileRoles(
      keys(contracts),
      (role) => contracts[role],
      undefined,
    ).filter(constrainsFileRole);

    const cardinality = group ? {} : getStructureCardinality(assigned, owned);

    const roleFiles = groupRoleFiles(assigned);

    const isPublic = await resolvePublic(path, metadata.public);

    return {
      ...(group ? { group: true as const } : {}),
      ...(strays.length === 0 ? {} : { strays }),
      ...cardinality,
      ...(keys(roleFiles).length === 0 ? {} : { roleFiles }),
      public: isPublic,
      ...defined({
        specifier: metadata.specifier,
      }),
      ...resolveExports(path, isPublic, metadata),
      internals: metadata.internals ?? internals,
      contributed: domainContract.complete(metadata.contributed ?? {}, path),
      ...defined({
        collects: metadata.collects,
      }),
      ...(publicRoles.length === 0 ? {} : { publicRoles }),
      ...defined({
        purpose: metadata.purpose,
        debt: metadata.debt,
      }),
    };
  }

  function collectsSourceOf(
    path: Directory,
  ): FieldSources["collects"] | undefined {
    return fieldSources.get(path)?.collects;
  }

  return {
    describe,
    metadataForDomain,
    collectsSourceOf,
  };
}
