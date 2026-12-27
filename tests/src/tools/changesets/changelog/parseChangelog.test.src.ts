import { readFileSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { join, map } from "@auaust/toolkit/array";

import { getReleaseLine, parseChangelog } from "#tools/changesets/changelog";

describe("parseChangelog", () => {
  test("reads a rendered breaking line and its migration note back", () => {
    const lines = getReleaseLine({
      id: "foo",
      summary: "- Remove! the foo option\n  Migrate: use `bar` instead",
      commit: "6c96561d0e4936412af60e5d2dbcd095f4be12cd",
    });

    expect(
      parseChangelog(`# pkg\n\n## 1.0.0\n\n### Major Changes\n\n${lines}\n`),
    ).toEqual([
      {
        version: "1.0.0",
        changes: [
          {
            verb: "Remove",
            breaking: true,
            description: "the foo option",
            hash: "6c96561d0",
            migration: { text: "use `bar` instead", steps: [] },
          },
        ],
      },
    ]);
  });

  test("fails on a changelog in the GitHub format, and on a stray note", () => {
    expect(() => {
      return parseChangelog(
        "# pkg\n\n## 1.0.0\n\n- [`6c96561`](https://github.com/o/r/commit/6c96561) Thanks [@u](https://github.com/u)! - Add foo\n",
      );
    }).toThrow("line 3");

    expect(() => {
      return parseChangelog("## 1.0.0\n\nSome prose\n  - Migrate: do it\n");
    }).toThrow("line 4");
  });

  test("fails on a selected release holding no change line, reading the rest", () => {
    const changelog = join(
      [
        "# pkg",
        "",
        "## 0.9.0",
        "",
        "### Minor Changes",
        "",
        "- Remove! the foo option (6c96561d0)",
        "",
        "## 0.8.0",
        "",
        "### Patch Changes",
        "",
        "  ",
        "",
        "## 0.7.0",
        "",
        "### Patch Changes",
        "",
        "- 5c9da0d: Add foo",
        "",
      ],
      "\n",
    );

    expect(() => {
      return parseChangelog(changelog);
    }).toThrow("Release 0.7.0 holds no `- <Verb> <change>` line (line 15)");

    expect(
      map(
        parseChangelog(changelog, {
          reads: (version) => {
            return version !== "0.7.0";
          },
        }),
        ({ version, changes }) => {
          return [version, changes.length];
        },
      ),
    ).toEqual([
      ["0.9.0", 1],
      ["0.8.0", 0],
    ]);
  });

  test("reads this repository's changelog", () => {
    const releases = parseChangelog(readFileSync("CHANGELOG.md", "utf-8"));

    expect(releases[0]?.changes.length).toBeGreaterThan(0);
  });
});
