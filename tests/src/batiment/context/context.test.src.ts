import { describe, expect, test } from "vitest";

import { flat, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { keys } from "@auaust/toolkit/object";
import { includes } from "@auaust/toolkit/string";

import { createFilesystem } from "#foundation/filesystem";
import { createProjectConfig } from "#project/config";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";

describe("context driver", () => {
  test("discovers once for every consumer of one config context", async () => {
    const { root } = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "src/index.ts": "",
      "tests/a.test.ts": "",
      "packages/a/.workspace.json": "{}",
    });

    const filesystem = createFilesystem(root);

    let discoveries = 0;

    const config = createProjectConfig({
      root,
      raw: withSourceRuntime({
        workspaces: {
          globs: {
            "packages/*": { name: "@x/{dir}" },
          },
        },
      }),
      configFile: undefined,
      filesystem: {
        ...filesystem,
        glob(patterns, options) {
          if (
            some(flat([patterns]), (glob) => {
              return includes(glob, ".workspace.json");
            })
          ) {
            discoveries += 1;
          }

          return filesystem.glob(patterns, options);
        },
      },
    });

    const [source, scopes] = await awaitAll([
      config.resolve("src"),
      config.resolve("scopes"),
      config.resolve("tests"),
      config.resolve("structure"),
    ]);

    expect(source.active).toBe(true);

    expect(keys(scopes.scopes)).toContain("packages/a");

    expect(discoveries).toBe(1);
  });
});
