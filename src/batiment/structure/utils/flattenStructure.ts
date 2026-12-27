import {
  renderOptionPath,
  type OptionOrigin,
  type OptionPath,
} from "@auaust/nexus/options";
import { filter, map } from "@auaust/toolkit/array";
import { entries, freeze, hasOwn, keys } from "@auaust/toolkit/object";

import {
  registerRoles,
  type RoleContract,
  type RoleRegistry,
} from "#batiment/roles";
import { getOptionKey } from "#foundation/options";
import type { DomainDeclaration, NamespaceDeclaration } from "#batiment/scopes";
import type { DeclaredStructure } from "#batiment/structure/types";
import type { Directory } from "#types";

const namespaceRoot = ".";

// @debt every default layer ranks alike, so two presets declaring a path as different kinds fail instead of the higher one winning
const originRanks: Readonly<Record<OptionOrigin["kind"], number>> = {
  declaration: 0,
  default: 1,
  statement: 2,
};

export function flattenStructure({
  namespaceName,
  root,
  structure,
  contract,
  published,
  origins,
  locate,
}: {
  namespaceName: string;
  root: OptionPath;
  structure: NamespaceDeclaration;
  contract: RoleContract;
  published: boolean;
  origins: ReadonlyMap<string, OptionOrigin>;
  /**
   * Names the source of the roles listed at a path.
   */
  locate?(path: OptionPath): string;
}): DeclaredStructure & {
  readonly defined: RoleRegistry;
  readonly optionPaths: Readonly<Record<Directory, OptionPath>>;
} {
  const defined: RoleRegistry = {
    contracts: {},
    aliases: {},
  };

  const namespaces: Record<
    Directory,
    DeclaredStructure["namespaces"][string]
  > = {};

  const domains: Record<string, DeclaredStructure["domains"][string]> = {};

  const optionPaths: Record<Directory, OptionPath> = {};

  function childPath(parent: Directory, name: string): Directory {
    return parent === namespaceRoot ? name : `${parent}/${name}`;
  }

  function rankOrigin(optionPath: OptionPath): number {
    const origin = origins.get(getOptionKey(optionPath));

    if (origin === undefined) {
      throw new Error(
        `The origin of "${renderOptionPath(optionPath)}" is missing, so its node kind cannot be decided`,
      );
    }

    return originRanks[origin.kind];
  }

  function dropLowerKind(
    path: Directory,
    option: OptionPath,
    name: string,
  ): string {
    const namespace = rankOrigin([...option, "namespaces", name]);
    const domain = rankOrigin([...option, "domains", name]);

    if (namespace === domain) {
      throw new Error(
        `${childPath(path, name)} is declared as a namespace and as a domain in the ${namespaceName} environment`,
      );
    }

    return namespace > domain ? `domains.${name}` : `namespaces.${name}`;
  }

  function visitChildren(
    path: Directory,
    node: NamespaceDeclaration | DomainDeclaration,
    option: OptionPath,
  ) {
    const dropped = new Set(
      map(
        filter(keys(node.namespaces), (name) => {
          return hasOwn(node.domains, name);
        }),
        (name) => {
          return dropLowerKind(path, option, name);
        },
      ),
    );

    for (const [name, namespace] of entries(node.namespaces)) {
      if (dropped.has(`namespaces.${name}`)) {
        continue;
      }

      visitNamespace(childPath(path, name), namespace, [
        ...option,
        "namespaces",
        name,
      ]);
    }

    for (const [name, domain] of entries(node.domains)) {
      if (dropped.has(`domains.${name}`)) {
        continue;
      }

      const child = childPath(path, name);
      const domainOption = [...option, "domains", name];

      optionPaths[child] = domainOption;

      domains[child] = freeze({
        purpose: domain.purpose,
        debt: domain.debt,
        collects: domain.collects,
        publicRoles: domain.publicRoles,
        public: domain.public,
        contributed: domain.contributed,
      });

      visitChildren(child, domain, domainOption);
    }
  }

  function visitNamespace(
    path: Directory,
    namespace: NamespaceDeclaration,
    option: OptionPath,
  ) {
    const enablePath = [...option, "roles", "enable"];

    const enable = registerRoles({
      owner: `${namespaceName}:${path}`,
      path: renderOptionPath(enablePath),
      option: enablePath,
      roles: namespace.roles.enable,
      locate: locate && (() => locate(enablePath)),
      registry: defined,
      contract,
      published,
    });

    optionPaths[path] = option;

    namespaces[path] = freeze({
      layers: namespace.layers,
      relation: namespace.relation,
      children: namespace.children,
      purpose: namespace.purpose,
      debt: namespace.debt,
      roles: freeze({ enable: freeze(enable) }),
      contributed: namespace.contributed,
    });

    visitChildren(path, namespace, option);
  }

  visitNamespace(namespaceRoot, structure, root);

  return freeze({
    namespaces: freeze(namespaces),
    domains: freeze(domains),
    defined,
    optionPaths: freeze(optionPaths),
  });
}
