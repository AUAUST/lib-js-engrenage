import { describe, expect, test } from "vitest";

import {
  findRegisteredRepository,
  locateIssue,
  parseGhReference,
  parseIssueReference,
  parseRepository,
  parseStem,
  parseWorkReference,
  renderReference,
} from "#foundation/references";
import {
  closableIssueSource,
  textReferenceSource,
} from "#foundation/references/constants";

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

describe("parseWorkReference", () => {
  test.each([
    ["foo", undefined],
    ["new-foo", undefined],
    ["#{new-foo}", undefined],
    ["toolkit.foo", "toolkit"],
    ["toolkit.new-foo", "toolkit"],
    ["#{toolkit.new-foo}", "toolkit"],
  ])("reads the draft %s", (text, repository) => {
    expect(parseWorkReference(text)).toEqual({
      kind: "draft",
      repository,
      stem: "new-foo",
    });
  });

  test("reads digits as an issue, never as a slug", () => {
    expect(parseWorkReference("12")).toMatchObject({ kind: "issue" });
  });

  test("refuses what is neither an issue nor a slug", () => {
    expect(parseWorkReference("Foo")).toBeUndefined();
    expect(parseWorkReference("#foo")).toBeUndefined();
  });
});

test("parseStem takes a draft file's stem alone, never a bare slug", () => {
  expect(parseStem("new-foo")).toMatchObject({ kind: "draft" });
  expect(parseStem("foo")).toBeUndefined();
  expect(parseStem("#12")).toBeUndefined();
});

test("textReferenceSource finds the marked forms, each read by the parser", () => {
  const text = "See #1, #{new-foo}. a/b#2 (https://github.com/a/b/issues/3); not 4, x#5, &#6; a/b#7-x or #2nd";

  const found = [...text.matchAll(new RegExp(textReferenceSource, "g"))].map(
    ([match]) => match,
  );

  expect(found).toEqual([
    "#1",
    "#{new-foo}",
    "a/b#2",
    "https://github.com/a/b/issues/3",
  ]);

  expect(found.map((match) => parseWorkReference(match))).not.toContain(
    undefined,
  );
});

test("textReferenceSource leaves link destinations and finds every brace", () => {
  const url = "https://github.com/a/b/issues/3";

  const text = `[x](${url}) <${url}>\n[y]: ${url}\nx#{new-foo} #{new-} #{}`;

  expect(text.match(new RegExp(textReferenceSource, "g"))).toEqual([
    "#{new-foo}",
    "#{new-}",
    "#{}",
  ]);
});

test("textReferenceSource leaves a URL whose rewriting would break a link", () => {
  const url = "https://github.com/a/b/issues/3";

  const text = `${url}?plain=1 <a href="${url}">x</a> https://x.dev/?to=${url}`;

  expect(text.match(new RegExp(textReferenceSource, "g"))).toBeNull();

  expect(`${url}?`.match(new RegExp(textReferenceSource, "g"))).toEqual([url]);
});

test("closableIssueSource finds the forms GitHub closes alone", () => {
  const text = "#1 a/b#2, https://github.com/a/b/issues/3 toolkit.4 5 #{toolkit.6}";

  expect(text.match(new RegExp(closableIssueSource, "g"))).toEqual([
    "#1",
    "a/b#2",
  ]);
});

test("parseGhReference takes gh's forms alone, whatever follows a URL's number", () => {
  const url = "https://github.com/a/b/issues/3";

  for (const [text, repository] of [
    ["3", undefined],
    ["#3", undefined],
    [url, "a/b"],
    [`${url}#issuecomment-9`, "a/b"],
  ] as const) {
    expect(parseGhReference(text)).toEqual({
      kind: "issue",
      repository,
      number: 3,
    });
  }

  for (const text of ["toolkit.3", "a/b#3", "3x"]) {
    expect(parseGhReference(text)).toBeUndefined();
  }
});

test("locateIssue reads the context a reference needs, full names as written", async () => {
  const context = {
    repository: () => Promise.resolve("a/b"),
    registry: () => Promise.resolve(new Map([["toolkit", "a/toolkit"]])),
  };

  const locate = (repository?: string) => {
    return locateIssue(
      {
        kind: "issue",
        repository,
        number: 3,
      },
      context,
    );
  };

  await expect(locate()).resolves.toEqual({ repository: "a/b", number: 3 });

  await expect(locate("toolkit")).resolves.toMatchObject({
    repository: "a/toolkit",
  });

  await expect(locate("x/y")).resolves.toMatchObject({ repository: "x/y" });

  await expect(locate("y")).rejects.toThrow("Unknown repository `y`");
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
