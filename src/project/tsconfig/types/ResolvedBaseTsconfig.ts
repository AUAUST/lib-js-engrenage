import type { ManagedListOption } from "@auaust/nexus/options";

import type { File } from "#types";

export interface ResolvedBaseTsconfig {
  readonly file: File;
  readonly extends: ManagedListOption<string> | undefined;
  readonly compilerOptions: Readonly<Record<string, unknown>>;
  readonly unmanaged: readonly string[];
}
