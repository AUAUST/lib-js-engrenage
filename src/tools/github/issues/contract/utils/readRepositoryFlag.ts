import { readShellLiteral, type ShellWord } from "#foundation/shell/index.ts";
import { readShellFlag } from "#tools/github/issues/contract/utils/readShellFlag.ts";

const repositoryPattern = /([\w.-]+\/[\w.-]+)$/;

export function readRepositoryFlag(
  words: readonly ShellWord[],
  valueFlags: ReadonlySet<string>,
): string | undefined {
  const repository = readShellLiteral(
    readShellFlag(words, ["--repo", "-R"], valueFlags),
  );

  return repository === undefined
    ? undefined
    : repositoryPattern.exec(repository)?.[1];
}
