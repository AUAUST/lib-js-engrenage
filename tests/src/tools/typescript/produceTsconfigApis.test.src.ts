import { describe, expect, test } from "vitest";

import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { validateConfig } from "#project/config/operations/validateConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { syncCompilerOptions } from "#tests/helpers/syncCompilerOptions.ts";

describe("API groups of tsconfig fields", () => {
  test("rejects API groups without a syntax level", async () => {
    const config = await validateConfig(
      createProjectConfig({
        root: createTemporaryProject().root,
        raw: {
          environments: {
            src: {
              execution: { apis: ["timers"] },
            },
          },
        },
        configFile: undefined,
      }),
    );

    await expect(config.resolve("environments.execution")).rejects.toThrow(
      /execution\.apis only applies to a baseline runtime/,
    );
  });

  test("appends the selected API groups to the source types only", async () => {
    const read = await syncCompilerOptions({
      environments: {
        src: {
          execution: { syntax: "2026-10", apis: ["timers", "crypto"] },
        },
      },
    });

    expect(read("src/tsconfig.json").types).toEqual([
      "@auaust/engrenage/apis/timers",
      "@auaust/engrenage/apis/crypto",
    ]);

    expect(read("bin/tsconfig.json").types).toEqual(["node"]);
  });

  test("rejects unknown API groups and Node sources", async () => {
    await expect(async () => {
      await syncCompilerOptions({
        environments: {
          src: {
            execution: { apis: ["dom"] },
          },
        },
      });
    }).rejects.toThrow(/"abort".*"url"/s);

    await expect(async () => {
      await syncCompilerOptions({
        environments: {
          src: {
            execution: {
              globals: "node",
              syntax: 24,
              apis: ["timers"],
            },
          },
        },
      });
    }).rejects.toThrow(/isomorphic globals/);
  });
});
