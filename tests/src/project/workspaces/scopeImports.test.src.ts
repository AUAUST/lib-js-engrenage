import { describe, expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import { createProjectLinter } from "#tests/helpers/createProjectLinter.ts";

describe("imports between scopes", () => {
  const direction = {
    "package.json": JSON.stringify({
      name: "app",
      type: "module",
      exports: {
        "./core": "./src/core/index.ts",
        "./tests/helper": "./tests/helpers/helper.ts",
      },
    }),
    "tsconfig.json": "{}",
    "shared.config.ts": "export {};\n",
    "src/core/index.ts": "export {};\n",
    "tests/helpers/helper.ts": "export {};\n",
    "theme/.workspace.json": "{}",
    "theme/package.json": JSON.stringify({
      name: "@scope/theme",
      type: "module",
      dependencies: { "app": "workspace:*", "@scope/lib": "workspace:*" },
    }),
    "theme/src/a.ts": "export {};\n",
    "theme/src/b.ts": "export {};\n",
    "lib/.workspace.json": "{}",
    "lib/package.json": JSON.stringify({
      name: "@scope/lib",
      type: "module",
      exports: { ".": "./src/index.ts" },
    }),
    "lib/src/index.ts": "export {};\n",
  };

  const inner = "`.` imports `theme`, a scope inside it. Move the shared code to `.`.";

  function byPath(specifier: string): string {
    return `\`theme\` reaches \`.\` through \`${specifier}\`; import it by package name, declared as a dependency.`;
  }

  test.each([
    ["tests/src/a.test.ts", "../../theme/src/a.ts", [inner]],
    ["shared.config.ts", "./theme/src/a.ts", [inner]],
    ["src/core/index.ts", "@scope/theme", [inner]],
    ["theme/src/a.ts", "#b", []],
    ["theme/src/a.ts", "app/core", []],
    [
      "theme/src/a.ts",
      "../../src/core/index.ts",
      [byPath("../../src/core/index.ts")],
    ],
    [
      "theme/src/a.ts",
      "../../shared.config.ts",
      [byPath("../../shared.config.ts")],
    ],
    ["theme/tests/src/a.test.ts", "app/tests/helper", []],
    [
      "theme/tests/src/a.test.ts",
      "../../../tests/helpers/helper.ts",
      [byPath("../../../tests/helpers/helper.ts")],
    ],
    ["theme/src/a.ts", "@scope/lib", []],
    [
      "lib/src/index.ts",
      "@scope/theme",
      ["`lib` imports `theme`, not a declared dependency of `lib`."],
    ],
  ])("%s importing %s reports %j", async (file, specifier, expected) => {
    const { lint } = await createProjectLinter(
      `export default {
  environments: { src: { execution: { globals: "node", syntax: 24 } } },
  workspaces: { globs: { theme: { name: "@scope/theme" }, lib: { name: "@scope/lib" } } },
};
`,
      { ...direction, [file]: `import "${specifier}";\n` },
    );

    const messages = await lint(file, (ruleId) => {
      return startsWith(ruleId, "batiment/import-");
    });

    expect(map(messages, ({ message }) => message)).toEqual(expected);
  });
});
