import { readShellLiteral, type ShellWord } from "#foundation/shell";

/**
 * The `BinaryTrap` on `engrenage eslint:fix` run without files, which lints
 * the whole project.
 */
export function findEslintFixTrap(
  name: string,
  [command, ...files]: readonly ShellWord[],
): string | undefined {
  if (
    name === "engrenage" &&
    readShellLiteral(command) === "eslint:fix" &&
    files.every((arg) => {
      return readShellLiteral(arg)?.startsWith("-");
    })
  ) {
    return "`pnpm engrenage eslint:fix` without files lints the whole project: name the files to lint";
  }
}
