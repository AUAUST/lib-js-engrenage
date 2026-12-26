import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { syncPackageScripts } from "#workflows/sync/setup/syncPackageScripts.ts";

const tools = { eslint: "*", vitest: "*" };

const fixtureExtension = `{
  name: "fixture",
  contributes: {
    "package.scripts": [
      {
        script: "test",
        stage: "verify",
        load: () => () => Promise.resolve("fixture check"),
      },
    ],
  },
}`;

async function sync(
  config: string,
  manifest: object = {},
  reporter = createTestReporter(),
  files: Record<string, string> = {},
) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      type: "module",
      devDependencies: tools,
      ...manifest,
    }),
    "engrenage.config.ts": `export default ${config};`,
    ...files,
  });

  const resolved = await loadConfig(project.root, { reporter });

  await syncPackageScripts(resolved);

  const synced = (await resolved.context.filesystem.read("package.json")) ?? "";

  const { scripts } = JSON.parse(synced) as {
    scripts?: Record<string, string>;
  };

  return scripts;
}

describe("syncPackageScripts", () => {
  test("writes the installed tools' scripts, overwriting and reporting a hand-written value", async () => {
    const reporter = createTestReporter();

    const scripts = await sync(
      "{}",
      {
        scripts: { lint: "eslint ." },
      },
      reporter,
    );

    expect(scripts).toMatchObject({
      lint: "engrenage eslint",
      test: "engrenage vitest",
      ci: "pnpm run ci:check",
    });

    expect(reporter.warnings).toEqual([
      expect.stringMatching(
        /scripts\.lint overwritten.*`prelint` or `postlint`/u,
      ),
    ]);
  });

  test("keeps the project's `pre` and `post` scripts around a synced one", async () => {
    const steps = {
      prelint: "project before",
      postlint: "project after",
    };

    expect(await sync("{}", { scripts: steps })).toMatchObject({
      ...steps,
      lint: "engrenage eslint",
    });
  });

  test("leaves an excluded name as it is, and removes an unmanaged entry equal to its catalogue value", async () => {
    const scripts = await sync(`{ packageScripts: { exclude: ["lint"] } }`, {
      scripts: { "lint": "eslint .", "lint:fix": "engrenage eslint:fix" },
    });

    expect(scripts?.["lint"]).toBe("eslint .");

    expect(
      await sync(`{ packageScripts: ["lint"] }`, {
        scripts: { "lint:fix": "engrenage eslint:fix", "own": "own" },
      }),
    ).toEqual({ lint: "engrenage eslint", own: "own" });
  });

  test("writes and removes nothing when disabled", async () => {
    const scripts = { "lint": "eslint .", "lint:fix": "engrenage eslint:fix" };

    expect(await sync(`{ packageScripts: false }`, { scripts })).toEqual(
      scripts,
    );
  });

  test("joins a contributed verify command after the main ones", async () => {
    const scripts = await sync(`{ extensions: [${fixtureExtension}] }`);

    expect(scripts?.["test"]).toBe("engrenage vitest && fixture check");
  });

  test("writes `ci:lint` only with a lint job", async () => {
    expect(await sync("{}")).not.toHaveProperty(["ci:lint"]);

    expect(await sync("{ github: { lintJob: true } }")).toHaveProperty(
      ["ci:lint"],
      "engrenage eslint",
    );
  });

  test("appends an engrenage command the catalogue lacks", async () => {
    const scripts = await sync(`{ packageScripts: { append: ["gate"] } }`);

    expect(scripts?.["gate"]).toBe("engrenage gate");
  });

  test("calls a bin the package declares itself as a consumer does", async () => {
    const scripts = await sync("{}", {
      name: "@auaust/engrenage",
      bin: { engrenage: "./bin/engrenage/executable.ts" },
    });

    expect(scripts?.["lint"]).toBe("engrenage eslint");
  });

  describe("scripts programs", () => {
    function withProgram(name: string) {
      return { [`scripts/${name}/program.ts`]: "export default undefined;" };
    }

    test("writes `engrenage run <name>`, a builtin yielding to its script included", async () => {
      const scripts = await sync(
        "{}",
        {},
        createTestReporter(),
        withProgram("clean"),
      );

      expect(scripts?.["clean"]).toBe("engrenage run clean");
    });

    test("throws for an install lifecycle name", async () => {
      await expect(
        sync("{}", {}, createTestReporter(), withProgram("install")),
      ).rejects.toThrow(/scripts\.install.*install lifecycle script/u);
    });

    test("throws for a builtin pnpm runs instead, of a program or appended name", async () => {
      await expect(
        sync("{}", {}, createTestReporter(), withProgram("ci")),
      ).rejects.toThrow(/scripts\.ci.*pnpm's builtin `ci`/u);

      await expect(
        sync(`{ packageScripts: { append: ["link"] } }`),
      ).rejects.toThrow(/scripts\.link.*pnpm's builtin `link`/u);
    });

    test("throws for a program named like a contributed script, naming both", async () => {
      await expect(
        sync("{}", {}, createTestReporter(), withProgram("lint")),
      ).rejects.toThrow(
        /scripts\.lint is given by tools\/eslint and program scripts\/lint\/program\.ts \(tools\/extendo\)/u,
      );
    });

    test("removes a deleted program's script and keeps a hand-written one", async () => {
      expect(
        await sync("{}", {
          scripts: { foo: "engrenage run foo" },
        }),
      ).not.toHaveProperty("foo");

      expect(
        (
          await sync("{}", {
            scripts: { foo: "node foo.js" },
          })
        )?.["foo"],
      ).toBe("node foo.js");
    });
  });
});
