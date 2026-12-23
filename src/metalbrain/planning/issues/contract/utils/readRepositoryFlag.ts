import { parseRepository } from "#foundation/references";
import { readShellLiteral, type ShellWord } from "#foundation/shell";
import { readShellFlag } from "#metalbrain/planning/issues/contract/utils/readShellFlag.ts";

export function readRepositoryFlag(
  words: readonly ShellWord[],
  valueFlags: ReadonlySet<string>,
): string | undefined {
  const repository = readShellLiteral(
    readShellFlag(words, ["--repo", "-R"], valueFlags),
  );

  return repository === undefined ? undefined : parseRepository(repository);
}
