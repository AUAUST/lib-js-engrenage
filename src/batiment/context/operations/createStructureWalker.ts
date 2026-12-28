import { join } from "node:path";

import { assemble, every, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { defined, freeze, getOwn } from "@auaust/toolkit/object";

import { assignRoleFiles } from "#batiment/context/operations/assignRoleFiles.ts";
import { listStructureDirectories } from "#batiment/context/operations/listStructureDirectories.ts";
import { describeNamespace } from "#batiment/context/utils/describeNamespace.ts";
import {
  extendRoleLocation,
  getStructureLayer,
  type createMirrorClassifier,
  type StaticLayout,
  type StrayFile,
  type StructureKind,
  type StructureNode,
  type StructureOptions,
  type StructureParent,
} from "#batiment/structure";
import type {
  StructureDomainResolver,
  StructureRoleResolver,
} from "#batiment/context/apis";
import type { ReadableFilesystem } from "#batiment/files";
import type { ResolvedRoles, RoleLocation } from "#batiment/roles";
import type { StructureContract } from "#batiment/scopes";
import type { Directories, Directory, File } from "#types";

const namespaceRoot = ".";

/**
 * The roles in effect inside a member of `parent` enabling `roles`.
 */
function enableRoles(
  parent: StructureParent,
  roles: { readonly enable: readonly string[] } | undefined,
): Pick<StructureParent, "scopes" | "owned"> {
  const enabled = roles?.enable ?? [];

  return {
    scopes: [...parent.scopes, ...enabled],
    owned: [...enabled, ...parent.owned],
  };
}

export function createStructureWalker({
  filesystem,
  options,
  group,
  layoutEntries,
  indexFile,
  rolesIn,
  roleResolver,
  domainResolver,
  structureContract,
  classifyMirror,
  listStrays,
  stops,
}: {
  filesystem: ReadableFilesystem;
  options: StructureOptions;
  group: boolean;
  layoutEntries: StaticLayout["entries"] | undefined;
  indexFile: File | undefined;
  rolesIn: Map<Directory, ResolvedRoles>;
  roleResolver: StructureRoleResolver;
  domainResolver: StructureDomainResolver;
  structureContract: StructureContract;
  classifyMirror: ReturnType<typeof createMirrorClassifier> | undefined;
  listStrays(
    assigned: readonly (readonly [File, string | undefined])[],
  ): readonly StrayFile[];
  stops: Directories;
}) {
  const optOut = new Set(options.optOut);

  const {
    rolesFor,
    roleOf,
    metadataOf,
    resolveFileNames,
    roleCardinality,
  } = roleResolver;

  const { describe, metadataForDomain } = domainResolver;

  async function straysOf(
    path: Directory,
    scopes: readonly string[],
  ): Promise<Pick<StructureNode, "strays">> {
    const strays = listStrays(
      await assignRoleFiles(filesystem, path, rolesFor(scopes)),
    );

    return strays.length === 0 ? {} : { strays };
  }

  async function build(
    envDirectory: Directory,
    subpath: string,
    parent: StructureParent,
  ): Promise<StructureNode> {
    const path = join(envDirectory, subpath);

    const {
      directory,
      namespace,
      exact,
      declared,
      metadata,
    } = describe(subpath);

    function locate(kind: StructureKind, role?: string): RoleLocation {
      return extendRoleLocation(
        parent.location,
        defined({
          kind,
          name: directory,
          path,
          role,
        }),
      );
    }

    async function node(
      kind: StructureKind,
      source: StructureNode["source"],
      extra: Partial<StructureNode>,
      {
        scopes = parent.scopes,
        owned = parent.owned,
        structured = false,
        location = locate(kind, extra.role),
        mirrored,
        children,
      }: {
        scopes?: readonly string[];
        owned?: readonly string[];
        structured?: boolean;
        location?: RoleLocation;
        mirrored?: StructureParent["mirrored"];
        children?: readonly StructureNode[];
      } = {},
    ): Promise<StructureNode> {
      const layer = kind === "role"
        ? undefined
        : getStructureLayer(directory, parent.layers);

      const built: StructureNode = freeze({
        path,
        name: directory,
        kind,
        source,
        ...defined({ layer }),
        ...extra,
        children: (
          children ??
          (await walk(envDirectory, subpath, {
            kind,
            layers: extra.layers,
            ...defined({ childKind: extra.childKind }),
            scopes,
            owned,
            structured,
            source,
            location,
            ...defined({ mirrored }),
          }))
        ),
      });

      rolesIn.set(path, rolesFor(scopes));

      return built;
    }

    async function domain(source: StructureNode["source"]) {
      const { scopes, owned } = enableRoles(parent, metadata.roles);

      return node(
        "domain",
        source,
        await metadataForDomain(path, scopes, metadata),
        { scopes, owned },
      );
    }

    async function inferredNamespace(children?: readonly StructureNode[]) {
      return node(
        "namespace",
        "inferred",
        {
          ...describeNamespace(undefined, structureContract.namespace, path),
          ...(await straysOf(path, parent.scopes)),
        },
        children === undefined ? {} : { children },
      );
    }

    const layoutEntry = parent.kind === "root" && layoutEntries !== undefined
      ? { listed: getOwn(layoutEntries, directory) }
      : undefined;

    if (layoutEntry !== undefined && layoutEntry.listed === undefined) {
      return node("unclassified", "inferred", {}, { children: [] });
    }

    if (namespace !== undefined) {
      const { scopes, owned } = enableRoles(parent, namespace.roles);

      return node(
        "namespace",
        namespace.source,
        {
          ...describeNamespace(namespace, structureContract.namespace, path),
          ...(await straysOf(path, scopes)),
        },
        {
          scopes,
          owned,
        },
      );
    }

    const mirrorClass = (
      classifyMirror === undefined ||
      declared !== undefined ||
      parent.kind === "role"
    )
      ? undefined
      : classifyMirror(directory, parent);

    const inferredRole = (
      parent.mirrored === undefined ||
      mirrorClass === undefined ||
      mirrorClass.counterpart?.kind === "role"
    )
      ? roleOf(directory, parent)
      : undefined;

    const role = layoutEntry === undefined
      ? inferredRole
      : layoutEntry.listed?.role;

    if (layoutEntry !== undefined && role === undefined) {
      return inferredNamespace();
    }

    if (exact !== undefined) {
      return domain(exact.source);
    }

    if (parent.kind === "role") {
      return role === undefined || !parent.structured
        ? node("unclassified", "inferred", {})
        : node("role", "inferred", {
            role,
            ...metadataOf(role, parent.scopes),
            ...(await roleCardinality(path, role, {
              scopes: parent.scopes,
              structured: false,
            })),
          });
    }

    if (
      role !== undefined &&
      parent.kind !== "namespace" &&
      !optOut.has(subpath)
    ) {
      const contained = rolesFor(parent.scopes).roles[role]?.roles;
      const scopes = assemble(parent.scopes, contained);
      const structured = contained !== undefined;
      const location = locate("role", role);

      const { fileNames } = resolveFileNames(role, scopes, location);

      return node(
        "role",
        "inferred",
        {
          role,
          ...metadataOf(role, parent.scopes),
          ...defined({ fileNames }),
          ...(await roleCardinality(path, role, {
            scopes,
            structured,
            fileNames,
          })),
        },
        {
          scopes,
          owned: assemble(contained, parent.owned),
          structured,
          location,
        },
      );
    }

    if (mirrorClass !== undefined) {
      const { kind, mirror, reason, mirrored } = mirrorClass;

      return node(
        kind,
        "inferred",
        defined({
          mirror,
          reason,
        }),
        {
          ...defined({ mirrored }),
          ...(kind === "unclassified" ? { children: [] } : {}),
        },
      );
    }

    if (
      group ||
      (indexFile !== undefined &&
        (await filesystem.exists(join(path, indexFile))))
    ) {
      return domain("inferred");
    }

    if (declared !== undefined || parent.childKind === "domains") {
      return domain(declared ?? parent.source);
    }

    const probed = await walk(envDirectory, subpath, {
      kind: "namespace",
      layers: undefined,
      scopes: parent.scopes,
      owned: parent.owned,
      structured: false,
      source: "inferred",
      location: locate("namespace"),
    });

    const holdsOnlyNamespacesAndDomains = (
      probed.length > 0 &&
      every(probed, ({ kind }) => {
        return kind === "domain" || kind === "namespace";
      })
    );

    return holdsOnlyNamespacesAndDomains
      ? inferredNamespace(probed)
      : node("unclassified", "inferred", {});
  }

  async function walk(
    envDirectory: Directory,
    subpath: string,
    parent: StructureParent,
  ): Promise<StructureNode[]> {
    if (parent.kind === "role" && !parent.structured) {
      return [];
    }

    const base = subpath === namespaceRoot ? "" : `${subpath}/`;

    const directories = await listStructureDirectories(
      filesystem,
      join(envDirectory, subpath),
      stops,
    );

    return awaitAll(
      map(directories, (directory) => {
        return build(envDirectory, `${base}${directory}`, parent);
      }),
    );
  }

  return walk;
}
