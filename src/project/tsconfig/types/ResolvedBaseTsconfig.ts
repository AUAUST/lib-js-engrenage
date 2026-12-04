import type { ManagedListOption } from "#foundation/options/index.ts";
import type { File } from "#types/File.ts";

export interface ResolvedBaseTsconfig {
  readonly file: File;
  readonly extends: ManagedListOption<string> | undefined;
  readonly compilerOptions: Readonly<Record<string, unknown>>;
  readonly unmanaged: readonly string[];
}
