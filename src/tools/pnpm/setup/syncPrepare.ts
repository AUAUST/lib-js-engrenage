import { every, map, some } from "@auaust/toolkit/array";
import { isString } from "@auaust/toolkit/guard";
import { includes, split } from "@auaust/toolkit/string";

import { packageJsonFile } from "#constants";
import { readJsonValue } from "#foundation/json";
import {
  parseShell,
  readShellLiteral,
  type ShellCommand,
} from "#foundation/shell";
import { jsonIndentation } from "#project/format/constants";
import { writePackageJsonValue } from "#project/package";
import { syncFiles } from "#project/sync";
import { restoreLinksCommand } from "#tools/pnpm/constants";
import type { LoadedConfig } from "#project/config";

const prepareLocation: [string, string] = ["scripts", "prepare"];

const restoreScript = `pnpm ${restoreLinksCommand}`;

const restoreWords = split(restoreLinksCommand, " ");

function isRestore({ words }: ShellCommand) {
  const texts = map(words, readShellLiteral);

  const command = texts[0] === "pnpm" ? texts.slice(1) : texts;

  return (
    command.length === restoreWords.length &&
    every(command, (text, index) => {
      return text === restoreWords[index];
    })
  );
}

/**
 * Makes the root `prepare` script restore the linked checkouts, after any command
 * it already runs, so the `pnpm install` and `pnpm update` replacing them repair
 * them, while registry consumers never run it. Runs engrenage through pnpm, which
 * also finds it in engrenage's own repository.
 */
// @debt a project installed with `--prod` lacks the `engrenage` executable, so its prepare fails the install, as lefthook's `lefthook install` does
export async function syncPrepare(config: LoadedConfig) {
  await syncFiles(config.context, [
    {
      file: packageJsonFile,
      update(content, path) {
        const prepare = readJsonValue(content, path, prepareLocation);

        if (isString(prepare)) {
          if (
            includes(prepare, restoreLinksCommand) &&
            some(parseShell(prepare), isRestore)
          ) {
            return content;
          }
        } else if (prepare !== undefined) {
          throw new Error(`${path} scripts.prepare is no string`);
        }

        return writePackageJsonValue(
          content,
          path,
          prepareLocation,
          prepare === undefined
            ? restoreScript
            : `${prepare} && ${restoreScript}`,
          jsonIndentation,
        );
      },
    },
  ]);
}
