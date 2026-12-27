import { isString } from "@auaust/toolkit";
import { join } from "@auaust/toolkit/array";

import { vitest } from "#constants";
import type { Step } from "#project/steps";

export function createEntryTestStep(): Step {
  return {
    name: "entry test",
    message: "Create a first test, importing the library?",
    async isMissing({ resolve, getTraits, hasDependency }) {
      const tests = await resolve("tests");

      const { published } = await getTraits();

      return (
        published &&
        (await hasDependency(vitest)) &&
        tests.dirs.length > 0 &&
        !tests.active
      );
    },
    async plan({ resolve, filesystem, readPackageJson }) {
      const {
        dirs: [directory],
      } = await resolve("tests");

      const name = await readPackageJson(["name"]);

      if (directory === undefined || !isString(name)) {
        throw new Error(
          "The entry test needs a tests directory and a package name",
        );
      }

      await filesystem.write(
        `${directory}/src/entry.test.ts`,
        join(
          [
            'import { expect, test } from "vitest";',
            "",
            `import * as library from ${JSON.stringify(name)};`,
            "",
            'test("the package entry loads", () => {',
            "  expect(library).toBeDefined();",
            "});",
            "",
          ],
          "\n",
        ),
      );
    },
  };
}
