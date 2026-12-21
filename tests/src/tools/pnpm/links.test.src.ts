import {
  existsSync,
  mkdirSync,
  readlinkSync,
  realpathSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname } from "node:path";

import { describe, expect, test } from "vitest";

import { withRunContext } from "#nexus/cli/operations/withRunContext.ts";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createCheckout } from "#tests/helpers/createCheckout.ts";
import { createRunScope } from "#tests/helpers/createRunScope.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkCheckout } from "#tools/pnpm/operations/linkCheckout.ts";
import { listLinks } from "#tools/pnpm/operations/listLinks.ts";
import { readLinks } from "#tools/pnpm/operations/readLinks.ts";
import { restoreLinks } from "#tools/pnpm/operations/restoreLinks.ts";
import { unlinkCheckout } from "#tools/pnpm/operations/unlinkCheckout.ts";

import link from "#bin/engrenage/actions/link.ts";

const name = "@auaust/engrenage";
const installed = "../.pnpm/engrenage/node_modules/@auaust/engrenage";
const linkPath = `node_modules/${name}`;
const installedStore = "node_modules/.pnpm/engrenage/node_modules/@auaust/engrenage";
const shim = "#!/bin/sh\nexec node ../.pnpm/engrenage/node_modules/@auaust/engrenage/dist/bin/engrenage.mjs\n";

function repositories() {
  return Promise.resolve(new Map([["engrenage", "AUAUST/engrenage"]]));
}

function createConsumer(dependencies: Record<string, string>) {
  const consumer = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "app",
      type: "module",
      devDependencies: dependencies,
    }),
    [`${installedStore}/package.json`]: JSON.stringify({
      name,
      version: "1.0.0",
      bin: { engrenage: "./dist/bin/engrenage.mjs" },
    }),
    [`${installedStore}/dist/bin/engrenage.mjs`]: "export {};\n",
    "node_modules/.bin/engrenage": shim,
  });

  mkdirSync(dirname(consumer.resolve(linkPath)), { recursive: true });

  symlinkSync(installed, consumer.resolve(linkPath));

  return consumer;
}

function createEngrenageCheckout(origin = "AUAUST/engrenage") {
  return createCheckout(origin, {
    "package.json": JSON.stringify({
      name,
      version: "1.1.0",
      bin: {
        engrenage: "./bin/engrenage/executable.ts",
        metalbrain: "./bin/metalbrain/executable.ts",
      },
      publishConfig: {
        bin: {
          engrenage: "./dist/bin/engrenage.mjs",
          metalbrain: "./dist/bin/metalbrain.mjs",
        },
      },
    }),
    "bin/engrenage/executable.ts": "export {};\n",
    "bin/metalbrain/executable.ts": "export {};\n",
    "dist/bin/engrenage.mjs": "export {};\n",
    "dist/bin/metalbrain.mjs": "export {};\n",
  });
}

async function linkEngrenage() {
  const consumer = createConsumer({ [name]: "^1.0.0" });
  const checkout = createEngrenageCheckout();

  await linkCheckout(
    { root: consumer.root, repositories },
    "engrenage",
    checkout.root,
  );

  return { consumer, checkout };
}

function readTarget(root: string, path = linkPath) {
  return realpathSync(`${root}/${path}`);
}

async function checkLinks(root: string) {
  const config = await loadConfig(root, { reporter: createTestReporter() });

  try {
    const [failure] = await runSync(config, { names: ["links"] });

    return failure?.error;
  } finally {
    loadConfig.refresh(root);
  }
}

async function expectRestored(root: string, message: string) {
  expect(await checkLinks(root)).toEqual(
    expect.objectContaining({ message: expect.stringContaining(message) }),
  );

  expect(await restoreLinks(root)).toEqual({
    restored: ["engrenage"],
    missing: [],
  });
}

describe("links", () => {
  test("links a checkout's built executables, lists it, and restores the installed package on removal", async () => {
    const { consumer, checkout } = await linkEngrenage();

    expect(await readLinks(consumer.root)).toEqual({
      engrenage: {
        package: name,
        directory: checkout.root,
        installed,
      },
    });

    expect(readTarget(consumer.root)).toBe(checkout.root);

    expect(readTarget(consumer.root, "node_modules/.bin/engrenage")).toBe(
      realpathSync(checkout.resolve("dist/bin/engrenage.mjs")),
    );

    expect(readTarget(consumer.root, "node_modules/.bin/metalbrain")).toBe(
      realpathSync(checkout.resolve("dist/bin/metalbrain.mjs")),
    );

    expect(await listLinks(consumer.root)).toEqual([
      expect.objectContaining({ short: "engrenage", holds: true }),
    ]);

    await unlinkCheckout(consumer.root, "engrenage");

    expect(readlinkSync(consumer.resolve(linkPath))).toBe(installed);

    expect(readTarget(consumer.root, "node_modules/.bin/engrenage")).toBe(
      realpathSync(
        consumer.resolve(`${installedStore}/dist/bin/engrenage.mjs`),
      ),
    );

    expect(existsSync(consumer.resolve("node_modules/.bin/metalbrain"))).toBe(
      false,
    );

    expect(await readLinks(consumer.root)).toEqual({});
  });

  test("fails the sync check once an install rewrites an executable's shim, until restored", async () => {
    const { consumer, checkout } = await linkEngrenage();

    rmSync(consumer.resolve("node_modules/.bin/engrenage"));

    writeFileSync(consumer.resolve("node_modules/.bin/engrenage"), shim);

    await expectRestored(
      consumer.root,
      `the executables of ${name} run another copy`,
    );

    expect(readTarget(consumer.root, "node_modules/.bin/engrenage")).toBe(
      realpathSync(checkout.resolve("dist/bin/engrenage.mjs")),
    );

    expect(await checkLinks(consumer.root)).toBeUndefined();
  });

  test("fails the sync check once an install repoints the symlink, until restored", async () => {
    const { consumer } = await linkEngrenage();

    rmSync(consumer.resolve(linkPath));

    symlinkSync(installed, consumer.resolve(linkPath));

    await expectRestored(consumer.root, "run `engrenage link --restore`");

    expect(await checkLinks(consumer.root)).toBeUndefined();
  });

  test("records the installed package an upgrading install put in place, which relinking and removal keep", async () => {
    const { consumer, checkout } = await linkEngrenage();

    const upgraded = "../.pnpm/engrenage@2/node_modules/@auaust/engrenage";

    const upgradedStore = consumer.resolve(
      "node_modules/.pnpm/engrenage@2/node_modules/@auaust/engrenage",
    );

    mkdirSync(dirname(upgradedStore), { recursive: true });

    renameSync(consumer.resolve(installedStore), upgradedStore);

    rmSync(consumer.resolve(linkPath));

    symlinkSync(upgraded, consumer.resolve(linkPath));

    await expectRestored(consumer.root, "run `engrenage link --restore`");

    expect(await readLinks(consumer.root)).toEqual({
      engrenage: {
        package: name,
        directory: checkout.root,
        installed: upgraded,
      },
    });

    await linkCheckout(
      { root: consumer.root, repositories },
      "engrenage",
      checkout.root,
    );

    await unlinkCheckout(consumer.root, "engrenage");

    expect(readlinkSync(consumer.resolve(linkPath))).toBe(upgraded);
  });

  test("restores an executable the checkout gained since linking", async () => {
    const { consumer, checkout } = await linkEngrenage();

    writeFileSync(
      checkout.resolve("package.json"),
      JSON.stringify({
        name,
        version: "1.2.0",
        bin: {
          engrenage: "./dist/bin/engrenage.mjs",
          metalbrain: "./dist/bin/metalbrain.mjs",
          batiment: "./dist/bin/batiment.mjs",
        },
      }),
    );

    writeFileSync(checkout.resolve("dist/bin/batiment.mjs"), "export {};\n");

    await expectRestored(
      consumer.root,
      `the executables of ${name} run another copy`,
    );

    expect(readTarget(consumer.root, "node_modules/.bin/batiment")).toBe(
      realpathSync(checkout.resolve("dist/bin/batiment.mjs")),
    );
  });

  test("refuses a checkout of another repository or a package the consumer does not depend on", async () => {
    const other = createEngrenageCheckout("AUAUST/toolkit");
    const consumer = createConsumer({ [name]: "^1.0.0" });

    await expect(
      linkCheckout(
        { root: consumer.root, repositories },
        "engrenage",
        other.root,
      ),
    ).rejects.toThrow("origin AUAUST/toolkit, not AUAUST/engrenage");

    const unrelated = createConsumer({});

    await expect(
      linkCheckout(
        { root: unrelated.root, repositories },
        "engrenage",
        createEngrenageCheckout().root,
      ),
    ).rejects.toThrow("in neither dependencies nor devDependencies");

    expect(readlinkSync(consumer.resolve(linkPath))).toBe(installed);

    expect(readlinkSync(unrelated.resolve(linkPath))).toBe(installed);
  });

  test("unlinks a checkout that no longer exists, which the sync check names", async () => {
    const { consumer, checkout } = await linkEngrenage();

    rmSync(checkout.root, { recursive: true, force: true });

    expect(await checkLinks(consumer.root)).toEqual(
      expect.objectContaining({
        message: expect.stringContaining(
          "run `engrenage link --remove engrenage`",
        ),
      }),
    );

    expect(await listLinks(consumer.root)).toEqual([
      expect.objectContaining({ short: "engrenage", present: false }),
    ]);

    expect(await restoreLinks(consumer.root)).toEqual({
      restored: [],
      missing: ["engrenage"],
    });

    await unlinkCheckout(consumer.root, "engrenage");

    expect(readlinkSync(consumer.resolve(linkPath))).toBe(installed);

    expect(await checkLinks(consumer.root)).toBeUndefined();
  });

  test("restores links from a workspace without loading a config that needs the checkout", async () => {
    const { consumer, checkout } = await linkEngrenage();

    writeFileSync(
      consumer.resolve("engrenage.config.ts"),
      'throw new Error("needs the checkout");\n',
    );

    mkdirSync(consumer.resolve("theme"));

    rmSync(consumer.resolve(linkPath));

    symlinkSync(installed, consumer.resolve(linkPath));

    mockCwd(consumer.resolve("theme"));

    await withRunContext(createRunScope(createTestReporter()), () => {
      return link(undefined, undefined, { restore: true });
    });

    expect(readTarget(consumer.root)).toBe(checkout.root);
  });
});
