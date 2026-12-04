import { ensureAnyOf, ensureIncludesAll } from "#foundation/processes/index.ts";

export function resolvePrettierArguments(args: readonly string[]): string[] {
  const resolved = [...args];

  ensureAnyOf(
    resolved,
    ["--check", "-c", "--write", "-w", "--list-different", "-l"],
    "--write",
  );

  ensureIncludesAll(resolved, [
    "--ignore-unknown",
    "--no-error-on-unmatched-pattern",
  ]);

  return resolved;
}
