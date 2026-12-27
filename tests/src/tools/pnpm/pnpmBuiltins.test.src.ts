import { execFileSync } from "node:child_process";

import { describe, expect, test } from "vitest";

import { flatMap, toSorted } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";
import { split } from "@auaust/toolkit/string";

import { pnpmBuiltins } from "#tools/pnpm/constants";

function readCommandTable(): readonly string[] {
  const help = execFileSync("pnpm", ["help", "--all"], { encoding: "utf-8" });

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
  test("pins each command and alias of the installed pnpm's command table", () => {
    const pinned = flatMap(entries(pnpmBuiltins), ([name, aliases]) => {
      return [name, ...aliases];
    });

    expect(toSorted(readCommandTable())).toEqual(toSorted(pinned));
  });
});
