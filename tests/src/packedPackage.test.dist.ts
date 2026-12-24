import { execFile } from "node:child_process";
import { mkdirSync, symlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import { expect, test } from "vitest";

import { keys } from "@auaust/toolkit/object";

import { workflowTimeout } from "#tests/constants.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

import manifest from "#package.json" with { type: "json" };

const run = promisify(execFile);

const packageRoot = fileURLToPath(new URL("../../", import.meta.url));

const metalbrainEntries = keys(manifest.exports)
  .filter((path) => path.startsWith("./future/metalbrain/"))
  .map((path) => `${manifest.name}${path.slice(1)}`);

const linked = [
  ...keys(manifest.dependencies),
  ...keys(manifest.peerDependencies),
  "@types/node",
];

async function createConsumer() {
  const consumer = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "consumer",
      private: true,
      type: "module",
      devDependencies: { [manifest.name]: "*" },
    }),
    "engrenage.config.ts": "export default {};\n",
    "eslint.config.ts": `import { defineEslintConfig } from "${manifest.name}/eslint";

export default defineEslintConfig({}, async (config) => {
  const { entityOf } = await config.resolve("entities");

  entityOf satisfies (file: string) => unknown;

  return [];
});
`,
    "tsconfig.json": JSON.stringify({
      compilerOptions: {
        module: "nodenext",
        target: "esnext",
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        types: ["node"],
      },
      files: ["eslint.config.ts"],
    }),
  });

  const { stdout } = await run(
    "pnpm",
    [
      "--config.ignore-scripts=true",
      "pack",
      "--json",
      "--pack-destination",
      consumer.root,
    ],
    { cwd: packageRoot, maxBuffer: Infinity },
  );

  const { filename } = JSON.parse(stdout) as { filename: string };

  const installed = consumer.resolve(`node_modules/${manifest.name}`);

  mkdirSync(installed, { recursive: true });

  await run("tar", [
    "-xzf",
    filename,
    "-C",
    installed,
    "--strip-components",
    "1",
  ]);

  for (const name of linked) {
    const link = consumer.resolve(`node_modules/${name}`);

    mkdirSync(dirname(link), { recursive: true });
    symlinkSync(join(packageRoot, "node_modules", name), link);
  }

  return { root: consumer.root, installed };
}

test(
  "the packed package runs a command, reads the hooks' data, provides each metalbrain entry and types the config a project's lint config resolves",
  { timeout: workflowTimeout },
  async () => {
    const { root, installed } = await createConsumer();

    await run(
      process.execPath,
      [
        join(installed, manifest.publishConfig.bin.engrenage),
        "migrations",
        "--from",
        manifest.version,
      ],
      { cwd: root },
    );

    expect(metalbrainEntries).not.toEqual([]);

    await run(
      process.execPath,
      [
        "--input-type=module",
        "--eval",
        `import { readModelFacts, readThoroughnessLimits } from "${manifest.name}/future/metalbrain/hooks";

await readModelFacts();
await readThoroughnessLimits();
await Promise.all(${JSON.stringify(metalbrainEntries)}.map((entry) => import(entry)));
`,
      ],
      { cwd: root },
    );

    const checked = run(
      process.execPath,
      [join(root, "node_modules/typescript/bin/tsc"), "--project", root],
      { cwd: root },
    ).then(
      ({ stdout }) => stdout,
      ({ stdout }: { stdout: string }) => stdout,
    );

    await expect(checked).resolves.toBe("");
  },
);
