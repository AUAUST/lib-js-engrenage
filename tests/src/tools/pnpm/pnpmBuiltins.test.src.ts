import { execFileSync } from "node:child_process";

import { describe, expect, test } from "vitest";

import { flatMap, toSorted } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";
import { split, trim } from "@auaust/toolkit/string";

import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { pnpmBuiltins } from "#tools/pnpm/constants";

function runPnpm(...args: readonly string[]): string {
  return execFileSync("pnpm", args, {
    encoding: "utf-8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function readCommandTable(): readonly string[] {
  const projectVersion = trim(runPnpm("--version"));

  const help = runPnpm("with", projectVersion, "help", "--all");

  const [, table = ""] = /^Commands:\n(.*?)\n\n/msu.exec(help) ?? [];

  return flatMap(split(table, "\n"), (line) => {
    const [
      ,
      name = "",
      description = "",
    ] = /^ {2}(\S+)\s+(.*)$/u.exec(line) ?? [];

    const [, aliases] = /\[alias(?:es)?: ([^\]]+)\]/u.exec(description) ?? [];

    return [name, ...(split(aliases, ", ") ?? [])];
  });
}

describe("pnpmBuiltins", () => {
  test(
    "pins each command and alias of the command table of the project's pnpm",
    { timeout: measuredTimeout({ secondsAlone: 10 }) },
    () => {
      const pinned = flatMap(entries(pnpmBuiltins), ([name, aliases]) => {
        return [name, ...aliases];
      });

      expect(toSorted(readCommandTable())).toEqual(toSorted(pinned));
    },
  );
});
