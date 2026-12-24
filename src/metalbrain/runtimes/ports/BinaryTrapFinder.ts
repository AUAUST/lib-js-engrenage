import type { ShellWord } from "#foundation/shell";

/**
 * Finds a shell trap of the host's own in the binary `name` a command runs through
 * pnpm with `args`, returning its fix, or `undefined` when it falls into none.
 */
export type BinaryTrapFinder = (
  name: string,
  args: readonly ShellWord[],
) => string | undefined;
