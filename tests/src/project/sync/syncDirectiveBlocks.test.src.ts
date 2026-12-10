import { describe, expect, test } from "vitest";

import { utils } from "#project/roles";
import { workflowTimeout } from "#tests/constants.ts";
import { createBarrelProject } from "#tests/helpers/createBarrelProject.ts";

const extension = {
  name: "test/directives",
  owns: {
    directives: {
      greet: {
        files() {
          return Promise.resolve([
            "src/a.ts",
            ".config/.cache/a.ts",
            ".gitignore",
            ".prettierignore",
            "data/a.json",
          ]);
        },
        load() {
          return Promise.resolve(({ args }: { args: readonly string[] }) => {
            return Promise.resolve(`hello ${args[0]}`);
          });
        },
      },
      other: {
        files() {
          return Promise.resolve(["src/b.ts"]);
        },
        load() {
          return Promise.resolve(() => Promise.resolve(undefined));
        },
      },
    },
  },
};

function createKit(files: Record<string, string>) {
  return createBarrelProject({
    files,
    roles: [utils()],
    domains: {},
    extensions: [extension],
  });
}

describe("blocks sync target", { timeout: workflowTimeout }, () => {
  test("fills a directive's block in the files it declares, skipping line markers", async () => {
    const { project, sync } = createKit({
      "src/a.ts": "// @debt note\n// @greet x\n// @end\n",
      "src/b.ts": "",
    });

    await sync();

    expect(project.read("src/a.ts")).toBe(
      "// @debt note\n// @greet x\nhello x\n// @end\n",
    );
  });

  test("fills the blocks of a file inside dot directories", async () => {
    const { project, sync } = createKit({
      "src/a.ts": "",
      "src/b.ts": "",
      ".config/.cache/a.ts": "// @greet y\n// @end\n",
    });

    await sync();

    expect(project.read(".config/.cache/a.ts")).toBe(
      "// @greet y\nhello y\n// @end\n",
    );
  });

  test("rejects a directive outside its files, naming the file and line", async () => {
    const { sync } = createKit({
      "src/a.ts": "",
      "src/b.ts": "const b = 1;\n// @greet x\n// @end\n",
    });

    await expect(sync()).rejects.toThrow(
      "src/b.ts: line 2: @greet fills only the files test/directives declares for it",
    );
  });

  test("rejects an unknown marker, naming the file", async () => {
    const { sync } = createKit({
      "src/a.ts": "// @unknown\n",
      "src/b.ts": "",
    });

    await expect(sync()).rejects.toThrow(
      /^src\/a\.ts: line 1: Unknown directive/,
    );
  });

  test("writes the markers of ignore files in their language's line comment", async () => {
    const { project, sync } = createKit({
      "src/a.ts": "",
      "src/b.ts": "",
      ".gitignore": "# @greet g\n# @end\n",
      ".prettierignore": "# @greet p\n# @end\n",
    });

    await sync();

    expect([
      project.read(".gitignore"),
      project.read(".prettierignore"),
    ]).toEqual([
      "# @greet g\n\nhello g\n\n# @end\n",
      "# @greet p\n\nhello p\n\n# @end\n",
    ]);
  });

  test("rejects a file whose language declares no comment syntax, naming the language", async () => {
    const { sync } = createKit({
      "src/a.ts": "",
      "src/b.ts": "",
      "data/a.json": "{}\n",
    });

    await expect(sync()).rejects.toThrow(
      "data/a.json is in json, which declares no comment syntax",
    );
  });
});
