import { homedir } from "node:os";
import { join, resolve } from "node:path";

import { filter } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { map } from "@auaust/toolkit/iterable";
import { trim } from "@auaust/toolkit/string";

import { pathExists } from "#foundation/filesystem";
import { gitDirectory } from "#tools/git/constants";
import { runGit } from "#tools/git/operations/runGit.ts";
import type { Directory, Files } from "#types";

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

  const [infoExclude, excludesFile] = await awaitAll([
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

  const configured = trim(excludesFile);

  const files = [
    resolve(root, trim(infoExclude)),
    configured === "" ? defaultExcludesFile() : resolve(root, configured),
  ];

  const exists = await awaitAll(map(files, (file) => pathExists(file)));

  return filter(files, (_, index) => exists[index]);
}
