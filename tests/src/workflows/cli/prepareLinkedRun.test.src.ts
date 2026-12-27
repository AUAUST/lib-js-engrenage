import { execFileSync } from "node:child_process";
import { realpathSync, rmSync, symlinkSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { describe, expect, test, vi } from "vitest";

import { trim } from "@auaust/toolkit/string";

import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createBuiltCheckout } from "#tests/helpers/createBuiltCheckout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { prepareLinkedRun } from "#workflows/cli/operations/prepareLinkedRun.ts";

const store = "node_modules/.pnpm/fixture/node_modules/fixture";
const installed = "../.pnpm/fixture/node_modules/fixture";

const manifest = JSON.stringify({
  name: "fixture",
  type: "module",
  bin: { fixture: "./dist/bin/cli.mjs" },
});

function readCommit(root: string, revision: string) {
  return trim(
    execFileSync("git", ["rev-parse", "--short=9", revision], {
      cwd: root,
      encoding: "utf-8",
    }),
  );
}

async function createFixture(linked: boolean) {
  const { checkout, commit } = await createBuiltCheckout(
    {
      "package.json": manifest,
      "src/cli.ts": "export {};\n",
      "dist/bin/cli.mjs": "export {};\n",
    },
    ["package.json", "src/cli.ts"],
  );

  const consumer = createTemporaryProject({
    "package.json": JSON.stringify({ name: "app", type: "module" }),
    [`${store}/package.json`]: manifest,
    [`${store}/dist/bin/cli.mjs`]: "export {};\n",
    ...(linked
      ? {
          ".config/engrenage/links.json": JSON.stringify({
            fixture: {
              package: "fixture",
              directory: checkout.root,
              installed,
            },
          }),
        }
      : {}),
  });

  symlinkSync(installed, consumer.resolve("node_modules/fixture"));

  mockCwd(consumer.root);

  return {
    checkout,
    commit,
    consumer,
    executable: pathToFileURL(consumer.resolve(`${store}/dist/bin/cli.mjs`))
      .href,
    deferred: pathToFileURL(checkout.resolve("dist/bin/cli.mjs")).href,
  };
}

describe("prepareLinkedRun", () => {
  test("restores a link an install replaced, defers to the checkout's build and runs it on", async () => {
    const stderr = vi.spyOn(process.stderr, "write").mockReturnValue(true);

    const {
      checkout,
      consumer,
      executable,
      deferred,
    } = await createFixture(true);

    expect(await prepareLinkedRun(executable)).toEqual({
      kind: "defer",
      url: deferred,
    });

    expect(realpathSync(consumer.resolve("node_modules/fixture"))).toBe(
      checkout.root,
    );

    expect(stderr).toHaveBeenCalledWith(
      expect.stringContaining("Restored the linked checkouts"),
    );

    stderr.mockClear();

    expect(await prepareLinkedRun(deferred)).toEqual({
      kind: "run",
      warnings: [],
    });

    expect(stderr).not.toHaveBeenCalled();
  });

  test("blocks a build older than the checkout's committed sources, naming its commit, HEAD and the fixes", async () => {
    vi.spyOn(process.stderr, "write").mockReturnValue(true);

    const { checkout, commit, deferred } = await createFixture(true);

    checkout.write("src/cli.ts", "export const changed = true;\n");

    expect(await prepareLinkedRun(deferred)).toEqual({
      kind: "run",
      warnings: [],
    });

    commit();

    expect(await prepareLinkedRun(deferred)).toEqual({
      kind: "blocked",
      error: new Error(
        `The build of the checkout ${checkout.root} linked to fixture, from commit ${readCommit(checkout.root, "HEAD~1")}, is older than its sources committed up to HEAD at commit ${readCommit(checkout.root, "HEAD")}: run \`pnpm build\` in it, or \`engrenage link --remove fixture\` to run the installed package`,
      ),
    });
  });

  test("blocks a checkout whose build recorded no sources, or lacks the running executable", async () => {
    vi.spyOn(process.stderr, "write").mockReturnValue(true);

    const { checkout, executable } = await createFixture(true);

    rmSync(checkout.resolve("dist/bin/cli.mjs"));

    expect(await prepareLinkedRun(executable)).toEqual({
      kind: "blocked",
      error: expect.objectContaining({
        message: expect.stringContaining("has no built dist/bin/cli.mjs"),
      }),
    });

    rmSync(checkout.resolve(".config/engrenage/build-sources.json"));

    expect(await prepareLinkedRun(executable)).toEqual({
      kind: "blocked",
      error: expect.objectContaining({
        message: expect.stringMatching(
          /has no record of the commit its build ran at/u,
        ),
      }),
    });
  });

  test("runs on with a warning per other linked checkout whose build is stale, unrecorded or unreadable", async () => {
    vi.spyOn(process.stderr, "write").mockReturnValue(true);

    const { checkout, consumer, deferred } = await createFixture(true);

    const library = await createBuiltCheckout(
      {
        "package.json": JSON.stringify({ name: "library" }),
        "src/index.ts": "export {};\n",
      },
      ["src/index.ts"],
    );

    consumer.write(
      ".config/engrenage/links.json",
      JSON.stringify({
        fixture: {
          package: "fixture",
          directory: checkout.root,
          installed,
        },
        library: {
          package: "library",
          directory: library.checkout.root,
          installed: "../.pnpm/library/node_modules/library",
        },
      }),
    );

    symlinkSync(
      library.checkout.root,
      consumer.resolve("node_modules/library"),
    );

    expect(await prepareLinkedRun(deferred)).toEqual({
      kind: "run",
      warnings: [],
    });

    library.checkout.write("src/index.ts", "export const changed = true;\n");

    library.commit();

    const fixes = "run `pnpm build` in it, or `engrenage link --remove library` to run the installed package";

    expect(await prepareLinkedRun(deferred)).toEqual({
      kind: "run",
      warnings: [expect.stringMatching(/linked to library, .* is older than/u)],
    });

    rmSync(library.checkout.resolve(".config/engrenage/build-sources.json"));

    expect(await prepareLinkedRun(deferred)).toEqual({
      kind: "run",
      warnings: [
        `The checkout ${library.checkout.root} linked to library has no record of the commit its build ran at, so its build may be stale: ${fixes}`,
      ],
    });

    library.checkout.write(".config/engrenage/build-sources.json", "{");

    expect(await prepareLinkedRun(deferred)).toEqual({
      kind: "run",
      warnings: [
        expect.stringMatching(
          /linked to library cannot be checked .*--remove/su,
        ),
      ],
    });

    checkout.write(".config/engrenage/build-sources.json", "{}");

    expect(await prepareLinkedRun(deferred)).toEqual({
      kind: "blocked",
      error: expect.objectContaining({
        message: expect.stringContaining("linked to fixture cannot be checked"),
      }),
    });
  });

  test("runs on silently without a link, and warns when the checkout is missing", async () => {
    const stderr = vi.spyOn(process.stderr, "write").mockReturnValue(true);

    expect(
      await prepareLinkedRun((await createFixture(false)).executable),
    ).toEqual({
      kind: "run",
      warnings: [],
    });

    expect(stderr).not.toHaveBeenCalled();

    const { checkout, executable } = await createFixture(true);

    rmSync(checkout.root, { recursive: true, force: true });

    expect(await prepareLinkedRun(executable)).toEqual({
      kind: "run",
      warnings: [],
    });

    expect(stderr).toHaveBeenCalledWith(
      expect.stringContaining("engrenage link --remove fixture"),
    );
  });
});
