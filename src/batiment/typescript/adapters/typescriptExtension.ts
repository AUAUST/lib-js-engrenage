import { freeze } from "@auaust/toolkit/object";

import {
  declarationExtension,
  moduleIndexFile,
  typescriptExtensions,
} from "#batiment/typescript/constants";
import type { LanguageExtension } from "#batiment/languages";
import type { DomainReexport } from "#batiment/typescript/types";

declare global {
  namespace Batiment {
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
 * read without loading the TypeScript compiler, and the `reexport` of domains.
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
