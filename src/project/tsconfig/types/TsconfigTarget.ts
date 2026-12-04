import type { EnvironmentInstance } from "#batiment/environments/index.ts";
import type { ManagedTsconfigFields } from "#project/tsconfig/types/ManagedTsconfigFields.ts";
import type { TsconfigKey } from "#project/tsconfig/types/TsconfigKey.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

/**
 * A tsconfig file sync writes: the base one or an environment's, in `scope`,
 * `.` for the root.
 */
export interface TsconfigTarget extends ManagedTsconfigFields {
  readonly key: TsconfigKey | "base";
  readonly scope: Directory;
  readonly file: File;
  // @debt optional whatever the key, so the include producer checks at runtime that an environment key carries one; a union discriminated by `key` would state it
  /**
   * The environment instance whose files the tsconfig checks, the root `tests`
   * one for `tests.dist`; unset for the base tsconfig.
   */
  readonly instance: EnvironmentInstance | undefined;
}
