import type { ManagedListOption } from "#foundation/options/index.ts";

/**
 * The tsconfig fields a project configures per file: a list option set to `false`
 * leaves its field to the file, `true` or `undefined` keeps engrenage's default.
 */
export interface ManagedTsconfigFields {
  readonly extends: ManagedListOption<string> | undefined;
  readonly include: ManagedListOption<string> | undefined;
  readonly exclude: ManagedListOption<string> | undefined;
  readonly lib: ManagedListOption<string> | undefined;
  readonly types: ManagedListOption<string> | undefined;
  /**
   * Written after the options engrenage derives.
   */
  readonly compilerOptions: Readonly<Record<string, unknown>>;
  /**
   * Dotted paths sync never writes.
   */
  readonly unmanaged: readonly string[];
}
