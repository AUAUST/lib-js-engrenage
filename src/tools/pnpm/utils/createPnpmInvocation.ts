import type { Invocation } from "#project/steps/index.ts";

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
