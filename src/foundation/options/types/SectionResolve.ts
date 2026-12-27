import type { ObjectReading } from "#foundation/options/apis";
import type { DeclarationEntries } from "#foundation/options/types/DeclarationEntries.ts";

/**
 * Computes a section's value from its validated input and the reading of its
 * option, both `undefined` without a declaration, reading other sections
 * through `config`.
 */
export type SectionResolve<Output, Config> = (
  input: unknown,
  config: Config,
  reading:
    ObjectReading<DeclarationEntries, unknown, unknown, never> | undefined,
) => Output | Promise<Output>;
