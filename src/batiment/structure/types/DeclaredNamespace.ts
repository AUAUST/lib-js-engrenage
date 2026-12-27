import type { OptionPath } from "@auaust/nexus/options";

import type { StructureDiagnostic } from "#batiment/report";
import type { NamespaceRoles, RoleRegistry } from "#batiment/roles";
import type {
  Layout,
  NamespaceStructureOption,
} from "#batiment/structure/ports";
import type { DeclaredStructure } from "#batiment/structure/types/DeclaredStructure.ts";
import type { StructureMetadata } from "#batiment/structure/types/StructureMetadata.ts";
import type { ValueOrigin } from "#foundation/options";
import type { Directories, Directory } from "#types";

// @debt `declared` and `read` are undefined together for a disabled or inactive environment, checked at runtime; a union discriminated by state would type it
export interface DeclaredNamespace {
  readonly name: string;
  readonly key: string;
  readonly dirs: Directories;
  readonly active: boolean;
  readonly option: NamespaceStructureOption;
  readonly layout: Layout | undefined;
  readonly roles: NamespaceRoles | undefined;
  readonly directoryRoles: ReadonlyMap<Directory, NamespaceRoles>;
  readonly declared:
    | (DeclaredStructure & {
        readonly defined: RoleRegistry;
        readonly optionPaths: Readonly<Record<Directory, OptionPath>>;
      })
    | undefined;
  readonly read:
    | {
        readonly metadata: readonly StructureMetadata[];
        readonly diagnostics: readonly StructureDiagnostic[];
      }
    | undefined;
  /**
   * Origins by `getOptionKey` of the option path.
   */
  readonly origins: ReadonlyMap<string, ValueOrigin>;
}
