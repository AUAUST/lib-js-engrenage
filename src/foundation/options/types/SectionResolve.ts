/**
 * Computes a section's value from its validated input, `undefined` without a
 * declaration, reading other sections through `config`.
 */
export type SectionResolve<Output, Config> = (
  input: unknown,
  config: Config,
) => Output | Promise<Output>;
