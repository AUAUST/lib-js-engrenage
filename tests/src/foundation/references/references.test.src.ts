import { describe, expect, test } from "vitest";

import {
  findRegisteredRepository,
  parseIssueReference,
  parseRepository,
  parseStem,
  renderReference,
} from "#foundation/references";

describe("parseIssueReference", () => {
  test.each([
    ["123", undefined],
    ["#123", undefined],
    ["toolkit.123", "toolkit"],
    ["#{toolkit.123}", "toolkit"],
    ["AUAUST/lib.js#123", "AUAUST/lib.js"],
    ["jane_acme/toolkit#123", "jane_acme/toolkit"],
    ["https://github.com/AUAUST/toolkit/issues/123", "AUAUST/toolkit"],
    ["https://github.com/AUAUST/toolkit/pull/123/", "AUAUST/toolkit"],
  ])("reads %s", (text, repository) => {
    expect(parseIssueReference(text)).toEqual({
      kind: "issue",
      repository,
      number: 123,
    });
  });

  test.each([
    "",
    "0",
    "#0",
    "new-foo",
    "123abc",
    "a.b.1",
    "toolkit#123",
    "https://gitlab.com/a/b/issues/1",
    "https://github.com/a/b/issues/1#issuecomment-2",
  ])("refuses `%s`", (text) => {
    expect(parseIssueReference(text)).toBeUndefined();
  });
});

test("parseStem takes a draft file's stem alone, never a bare slug", () => {
  expect(parseStem("new-foo")).toMatchObject({ kind: "draft" });
  expect(parseStem("foo")).toBeUndefined();
  expect(parseStem("#12")).toBeUndefined();
});

test("parseRepository reads full names, URLs and remotes, never short names", () => {
  for (const value of [
    "AUAUST/toolkit",
    "https://github.com/AUAUST/toolkit",
    "github.com/AUAUST/toolkit",
    "git@github.com:AUAUST/toolkit.git",
    "git+https://github.com/AUAUST/toolkit.git",
  ]) {
    expect(parseRepository(value)).toBe("AUAUST/toolkit");
  }

  expect(parseRepository("jane_acme/toolkit")).toBe("jane_acme/toolkit");
  expect(parseRepository("toolkit")).toBeUndefined();
});

test("findRegisteredRepository takes a short or full name, in any case", () => {
  const registry = new Map([["toolkit", "AUAUST/toolkit"]]);
  const entry = { short: "toolkit", repository: "AUAUST/toolkit" };

  expect(findRegisteredRepository(registry, "toolkit")).toEqual(entry);
  expect(findRegisteredRepository(registry, "auaust/Toolkit")).toEqual(entry);

  expect(() => findRegisteredRepository(registry, "a/b")).toThrow(
    "Unknown repository `a/b`; registered: toolkit (AUAUST/toolkit)",
  );
});

test("renderReference shortens an issue of the target repository alone", () => {
  const location = { repository: "a/b", number: 1 };

  expect(renderReference(location, "A/B")).toBe("#1");
  expect(renderReference(location, "a/c")).toBe("a/b#1");
  expect(renderReference(location)).toBe("a/b#1");
});
