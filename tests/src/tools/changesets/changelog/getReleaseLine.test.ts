import { describe, expect, test } from "vitest";

import { getReleaseLine } from "@auaust/engrenage/changesets/changelog";

const commit = "6c96561d0e4936412af60e5d2dbcd095f4be12cd";

describe("getReleaseLine", () => {
  test("renders each summary line with the short hash, its migration note nested under it", () => {
    const summary = [
      "- Add the `foo` option",
      "- Change the default output directory to `out`",
      "  Migrate:",
      "  1. Delete `dist`",
      "  2. Point the build script to `out`",
    ].join("\n");

    expect(
      getReleaseLine({
        id: "foo",
        summary,
        commit,
      }),
    ).toBe(
      [
        "- Add the `foo` option (6c96561d0)",
        "- Change the default output directory to `out` (6c96561d0)",
        "  - Migrate:",
        "    1. Delete `dist`",
        "    2. Point the build script to `out`",
      ].join("\n"),
    );
  });

  test("renders a changeset without a commit without a hash", () => {
    expect(
      getReleaseLine({
        id: "foo",
        summary: "- Fix the bar check\n- Remove! the foo option\n",
      }),
    ).toBe("- Fix the bar check\n- Remove! the foo option");
  });

  test("fails on a summary without a change line, naming its changeset", () => {
    expect(() => {
      return getReleaseLine({ id: "foo", summary: "Fixed things." });
    }).toThrow(".changeset/foo.md");
  });
});
