import { execFile } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import { expect, test } from "vitest";

import { keys } from "@auaust/toolkit/object";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

import manifest from "#package.json" with { type: "json" };

const run = promisify(execFile);

function rejectPeers(peers: readonly string[]): string {
  return `
import { registerHooks } from "node:module";

const peers = ${JSON.stringify(peers)};

registerHooks({
  resolve(specifier, context, next) {
    if (peers.some((peer) => specifier === peer || specifier.startsWith(peer + "/"))) {
      throw new Error("Optional peer imported: " + specifier);
    }

    return next(specifier, context);
  },
});
`;
}

const packageRoot = fileURLToPath(new URL("../../", import.meta.url));

const hookImport = `data:text/javascript,${encodeURIComponent(
  rejectPeers(keys(manifest.peerDependenciesMeta)),
)}`;

test("the root entry imports with no optional peer installed", async () => {
  const { stderr } = await run(
    process.execPath,
    [
      "--import",
      hookImport,
      "--input-type=module",
      "--eval",
      `await import("${manifest.name}");`,
    ],
    { cwd: packageRoot },
  );

  expect(stderr).toBe("");
});

test("the bin restores and runs a link to this checkout with no optional peer installed", async () => {
  const consumer = createTemporaryProject({
    "package.json": JSON.stringify({ name: "consumer", type: "module" }),
    ".config/engrenage/links.json": JSON.stringify({
      engrenage: {
        package: manifest.name,
        directory: packageRoot,
        installed: packageRoot,
      },
    }),
  });

  mkdirSync(dirname(consumer.resolve(`node_modules/${manifest.name}`)), {
    recursive: true,
  });

  const { stdout } = await run(
    process.execPath,
    [
      "--import",
      hookImport,
      join(packageRoot, manifest.publishConfig.bin.engrenage),
      "link",
    ],
    { cwd: consumer.root },
  );

  expect(stdout).toContain(`engrenage: ${packageRoot}`);
});
