import { execFileSync } from "node:child_process";

import { describe, expect, test } from "vitest";

import { pnpmBuiltins } from "#tools/pnpm/constants";

function readCommandTable(): readonly string[] {
  const help = execFileSync("pnpm", ["help", "--all"], { encoding: "utf-8" });

  const [, table = ""] = /^Commands:\n(.*?)\n\n/msu.exec(help) ?? [];

  return table.split("\n").flatMap((line) => {
    const [
      ,
      name = "",
      description = "",
    ] = /^ {2}(\S+)\s+(.*)$/u.exec(line) ?? [];

    const [, aliases] = /\[alias(?:es)?: ([^\]]+)\]/u.exec(description) ?? [];

    return [name, ...(aliases?.split(", ") ?? [])];
  });
}

describe("pnpmBuiltins", () => {
  test("pins each command and alias of the installed pnpm's command table", () => {
    const pinned = Object.entries(pnpmBuiltins).flatMap(([name, aliases]) => {
      return [name, ...aliases];
    });

    expect(readCommandTable().toSorted()).toEqual(pinned.toSorted());
  });
});
