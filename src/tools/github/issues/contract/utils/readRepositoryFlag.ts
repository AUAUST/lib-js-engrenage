import { readShellLiteral, type ShellWord } from "#foundation/shell/index";
import { readShellFlag } from "#tools/github/issues/contract/utils/readShellFlag";

const repositoryPattern = /([\w.-]+\/[\w.-]+)$/;

export function readRepositoryFlag(
  words: readonly ShellWord[],
): string | undefined {
  const repository = readShellLiteral(readShellFlag(words, ["--repo", "-R"]));

  return repository === undefined
    ? undefined
    : repositoryPattern.exec(repository)?.[1];
}
