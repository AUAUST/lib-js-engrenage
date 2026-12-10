import { realpathSync, rmSync, symlinkSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { describe, expect, test, vi } from "vitest";

import { createBuildSources } from "#project/build/operations/createBuildSources.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { prepareLinkedRun } from "#workflows/cli/operations/prepareLinkedRun.ts";

const store = "node_modules/.pnpm/fixture/node_modules/fixture";
const installed = "../.pnpm/fixture/node_modules/fixture";

const manifest = JSON.stringify({
  name: "fixture",
  type: "module",
  bin: { fixture: "./dist/bin/cli.mjs" },
});

async function createFixture(linked: boolean) {
  const checkout = createTemporaryProject({
    "package.json": manifest,
    "src/cli.ts": "export {};\n",
    "dist/bin/cli.mjs": "export {};\n",
  });

  const record = createBuildSources({
    root: checkout.root,
    inputs: ["package.json", "src/cli.ts"],
  });

  await record.write();

  const consumer = createTemporaryProject({
    "package.json": JSON.stringify({ name: "app", type: "module" }),
    [`${store}/package.json`]: manifest,
    [`${store}/dist/bin/cli.mjs`]: "export {};\n",
    ...(linked
      ? {
          ".engrenage/links.json": JSON.stringify({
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

    expect(await prepareLinkedRun(deferred)).toEqual({ kind: "run" });

    expect(stderr).not.toHaveBeenCalled();
  });

  test("blocks a build older than the checkout's sources, naming the build and the unlink", async () => {
    vi.spyOn(process.stderr, "write").mockReturnValue(true);

    const { checkout, deferred } = await createFixture(true);

    checkout.write("src/cli.ts", "export const changed = true;\n");

    expect(await prepareLinkedRun(deferred)).toEqual({
      kind: "blocked",
      error: new Error(
        `The build of the checkout ${checkout.root} linked to fixture is older than its sources, so this run stops before running stale code: run \`pnpm build\` in it, or \`engrenage link --remove fixture\` to run the installed package`,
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

    rmSync(checkout.resolve(".engrenage/build-sources.json"));

    expect(await prepareLinkedRun(executable)).toEqual({
      kind: "blocked",
      error: expect.objectContaining({
        message: expect.stringMatching(
          /has no record of the sources its build consumed/u,
        ),
      }),
    });
  });

  test("runs on silently without a link, and warns when the checkout is missing", async () => {
    const stderr = vi.spyOn(process.stderr, "write").mockReturnValue(true);

    expect(
      await prepareLinkedRun((await createFixture(false)).executable),
    ).toEqual({ kind: "run" });

    expect(stderr).not.toHaveBeenCalled();

    const { checkout, executable } = await createFixture(true);

    rmSync(checkout.root, { recursive: true, force: true });

    expect(await prepareLinkedRun(executable)).toEqual({ kind: "run" });

    expect(stderr).toHaveBeenCalledWith(
      expect.stringContaining("engrenage link --remove fixture"),
    );
  });
});
