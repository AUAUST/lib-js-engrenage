import { freeze } from "@auaust/toolkit/object";

import {
  declarationExtension,
  moduleIndexFile,
  typescriptExtensions,
} from "#batiment/typescript/constants";
import type { LanguageExtension } from "#batiment/languages";
import type {
  DomainAddress,
  DomainReexport,
  RoleExports,
  RoleReexport,
  RoleSubpath,
} from "#batiment/typescript/types";

declare global {
  namespace Batiment {
    interface RoleFields {
      /**
       * Export style of the role's modules, for values and types apart, or one
       * for both; a `typeOnly` role exports no value.
       *
       * @default none
       */
      exports: RoleExports;
      /**
       * How the root entry re-exports the role's barrel, which only a global
       * role with `index` has there.
       *
       * @default none
       */
      reexport: RoleReexport;
      /**
       * Whether its files, or its barrel with `index`, are package subpaths,
       * from the environment `root` only or public domains too.
       *
       * @default false
       */
      subpath: RoleSubpath;
    }

    interface DomainFields {
      /**
       * Public specifier of the domain, overriding the one derived from its path.
       *
       * @default none
       */
      specifier: DomainAddress["specifier"];
      /**
       * Extra package exports of a public domain: files of its directory by
       * subpath under its specifier.
       *
       * @default none
       */
      exports: DomainAddress["exports"];
      /**
       * Overrides `structure.internals` for this domain.
       *
       * @default none
       */
      internals: DomainAddress["internals"];
      /**
       * How the generated root entry re-exports the domain's: as a `namespace`,
       * by default, `flat`, or both.
       */
      reexport: DomainReexport;
    }
  }
}

/**
 * Batiment's TypeScript extension: the `typescript` and `javascript` languages,
 * read without loading the TypeScript compiler, the `exports`, `reexport`
 * and `subpath` of roles, and the `specifier`, `exports`, `internals` and
 * `reexport` of domains.
 */
export const typescriptExtension = freeze({
  name: "batiment/typescript",
  contributes: freeze({
    languages: freeze([
      freeze({
        name: "typescript",
        extensions: typescriptExtensions,
        indexFile: moduleIndexFile,
        modules: true,
        declarations: declarationExtension,
        async configure() {
          const {
            listTypescriptExtensions,
          } = await import("#batiment/typescript/utils/listTypescriptExtensions.ts");

          return listTypescriptExtensions;
        },
      } as const),
      freeze({
        name: "javascript",
        extensions: freeze([".js", ".mjs", ".cjs"] as const),
        indexFile: moduleIndexFile,
        modules: true,
      } as const),
    ] as const),
    fields: freeze([
      freeze({
        name: "exports",
        member: "role",
        async load() {
          const {
            roleExportsSchema,
          } = await import("#batiment/typescript/config/schemas/roleExportsSchema.ts");

          return roleExportsSchema;
        },
        async complete() {
          const {
            completeRoleExports,
          } = await import("#batiment/typescript/utils/completeRoleExports.ts");

          return completeRoleExports;
        },
        async print() {
          const {
            printRoleExports,
          } = await import("#batiment/typescript/utils/printRoleExports.ts");

          return printRoleExports;
        },
      } as const),
      freeze({
        name: "reexport",
        member: "role",
        async load() {
          const {
            roleReexportSchema,
          } = await import("#batiment/typescript/config/schemas/roleReexportSchema.ts");

          return roleReexportSchema;
        },
        async complete() {
          const {
            completeRoleReexport,
          } = await import("#batiment/typescript/utils/completeRoleReexport.ts");

          return completeRoleReexport;
        },
        async print() {
          const {
            printRoleReexport,
          } = await import("#batiment/typescript/utils/printRoleReexport.ts");

          return printRoleReexport;
        },
      } as const),
      freeze({
        name: "subpath",
        member: "role",
        async load() {
          const {
            roleSubpathSchema,
          } = await import("#batiment/typescript/config/schemas/roleSubpathSchema.ts");

          return roleSubpathSchema;
        },
        async complete() {
          const {
            completeRoleSubpath,
          } = await import("#batiment/typescript/utils/completeRoleSubpath.ts");

          return completeRoleSubpath;
        },
        async print() {
          const {
            printRoleSubpath,
          } = await import("#batiment/typescript/utils/printRoleSubpath.ts");

          return printRoleSubpath;
        },
      } as const),
      freeze({
        name: "specifier",
        member: "domain",
        async load() {
          const {
            domainSpecifierSchema,
          } = await import("#batiment/typescript/config/schemas/domainSpecifierSchema.ts");

          return domainSpecifierSchema;
        },
      } as const),
      freeze({
        name: "exports",
        member: "domain",
        async load() {
          const {
            domainExportsSchema,
          } = await import("#batiment/typescript/config/schemas/domainExportsSchema.ts");

          return domainExportsSchema;
        },
      } as const),
      freeze({
        name: "internals",
        member: "domain",
        async load() {
          const {
            domainInternalsSchema,
          } = await import("#batiment/typescript/config/schemas/domainInternalsSchema.ts");

          return domainInternalsSchema;
        },
      } as const),
      freeze({
        name: "reexport",
        member: "domain",
        async load() {
          const {
            domainReexportSchema,
          } = await import("#batiment/typescript/config/schemas/domainReexportSchema.ts");

          return domainReexportSchema;
        },
      } as const),
    ] as const),
  }),
} as const) satisfies LanguageExtension;
