import type { Invocation } from "#project/steps";

export function createPnpmInvocation(
  args: readonly string[],
  { interactive = false }: { interactive?: boolean } = {},
): Invocation {
  return {
    command: "pnpm",
    args,
    interactive,
  };
}
