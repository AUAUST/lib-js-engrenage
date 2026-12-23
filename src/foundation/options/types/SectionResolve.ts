/**
 * Computes a section's value from its validated input, `undefined` without a
 * declaration, reading other sections through `config`.
 *
 * A function type, as `Section` holding a method would let a host pass a resolver
 * lacking what `config` requires.
 */
export type SectionResolve<Output, Config> = (
  input: unknown,
  config: Config,
) => Output | Promise<Output>;
