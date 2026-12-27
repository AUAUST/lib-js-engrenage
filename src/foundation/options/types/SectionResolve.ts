import type { OptionReading } from "@auaust/nexus/options";

/**
 * Computes a section's value from its validated input and the reading of its
 * option, both `undefined` without a declaration, reading other sections
 * through `config`.
 */
export type SectionResolve<Output, Config> = (
  input: unknown,
  config: Config,
  reading: OptionReading<unknown, unknown, never> | undefined,
) => Output | Promise<Output>;
