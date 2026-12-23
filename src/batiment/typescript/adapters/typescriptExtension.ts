import { freeze } from "@auaust/toolkit/object";

import {
  declarationExtension,
  moduleIndexFile,
  typescriptExtensions,
} from "#batiment/typescript/constants";
import type { LanguageExtension } from "#batiment/languages";
import type {
  DomainReexport,
  RoleExports,
  RoleReexport,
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
    }

    interface DomainFields {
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
 * read without loading the TypeScript compiler, the `exports` and `reexport` of
 * roles, and the `reexport` of domains.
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
