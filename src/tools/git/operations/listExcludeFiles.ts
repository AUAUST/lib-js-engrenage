import { homedir } from "node:os";
import { join, resolve } from "node:path";

import { filter } from "@auaust/toolkit/array";
import { map } from "@auaust/toolkit/iterable";

import { pathExists } from "#foundation/filesystem/index.ts";
import { gitDirectory } from "#tools/git/constants.ts";
import { runGit } from "#tools/git/operations/runGit.ts";
import type { Directory } from "#types/Directory.ts";
import type { Files } from "#types/Files.ts";

function defaultExcludesFile(): string {
  const configHome = process.env.XDG_CONFIG_HOME;

  return join(
    configHome === undefined || configHome === ""
      ? join(homedir(), ".config")
      : configHome,
    "git",
    "ignore",
  );
}

export async function listExcludeFiles(root: Directory): Promise<Files> {
  if (!(await pathExists(join(root, gitDirectory)))) {
    return [];
  }

  const [infoExclude, excludesFile] = await Promise.all([
    runGit(root, ["rev-parse", "--git-path", "info/exclude"]),
    runGit(root, [
      "config",
      "--path",
      "--default",
      "",
      "--get",
      "core.excludesFile",
    ]),
  ]);

  const configured = excludesFile.trim();

  const files = [
    resolve(root, infoExclude.trim()),
    configured === "" ? defaultExcludesFile() : resolve(root, configured),
  ];

  const exists = await Promise.all(map(files, (file) => pathExists(file)));

  return filter(files, (_, index) => exists[index]);
}
