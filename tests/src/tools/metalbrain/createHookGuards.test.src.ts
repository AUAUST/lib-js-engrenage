import { expect, test } from "vitest";

import { filter } from "@auaust/toolkit/array";
import { includes } from "@auaust/toolkit/string";

import { recordLoadedModules } from "#tests/helpers/recordLoadedModules.ts";

const readingModules = /\/src\/(?:foundation\/shell\/|tools\/metalbrain\/operations\/findHookBypass\.ts$)/u;

// @debt asserts which modules load, an implementation detail, instead of behaviour (BL-9f2b2c)
test("checking a git command loads only what reads the command", async () => {
  const urls = await recordLoadedModules(
    'if ((await guards.findGateBypass("git commit -n")) === undefined) throw new Error("bypass missed");',
    'const { createHookGuards } = await import("#tools/metalbrain/adapters/createHookGuards.ts"); const guards = createHookGuards();',
  );

  expect(urls).toContainEqual(
    expect.stringContaining(
      "/src/tools/metalbrain/operations/findHookBypass.ts",
    ),
  );

  expect(
    filter(urls, (url) => {
      return (
        includes(url, "/src/") &&
        !includes(url, "/node_modules/") &&
        !readingModules.test(url)
      );
    }),
  ).toEqual([]);
});
