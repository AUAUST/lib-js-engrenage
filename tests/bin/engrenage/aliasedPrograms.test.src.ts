import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { extendoModule } from "#tests/constants.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { getExecutable } from "#tests/helpers/getExecutable.ts";
import { syncAliases } from "#tools/typescript/setup/syncAliases.ts";

const run = promisify(execFile);

const bundledConfig = '{ environments: { src: { execution: { globals: "node", syntax: 24 }, bundled: true } } }';

async function createAliasedProject() {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({ name: "project", type: "module" }),
    "tsconfig.json": "{}",
    "engrenage.config.ts": `export default ${bundledConfig};\n`,
    "src/core/index.ts": 'export const greeting: string = "aliased";\n',
    "scripts/greet/program.ts": `import { command, program } from "${extendoModule}";
import { greeting } from "#core";

export default program({
  root: command({
    name: "greet",
    description: "Greets through an alias.",
    action() {
      return Promise.resolve(() => {
        process.stdout.write(\`program \${greeting}\`);
      });
    },
  }),
});
`,
    "scripts/shout/executable.ts": 'import { greeting } from "#core";\n\nprocess.stdout.write(`executable ${greeting}`);\n',
  });

  const config = await loadConfig(project.root);

  await syncAliases(config);

  await config.context.filesystem.flush();

  project.write(
    "engrenage.config.ts",
    `import { greeting } from "#core";\n\nexport default { ...${bundledConfig}, name: greeting };\n`,
  );

  return project;
}

function runEngrenage(root: string, ...args: string[]) {
  return run(process.execPath, [getExecutable(), ...args], { cwd: root });
}

describe("programs importing a bundled src through its generated aliases", () => {
  test(
    "a program and the config importing a generated alias load, listed and run",
    { timeout: binaryTimeout },
    async () => {
      const { root } = await createAliasedProject();

      const { stdout: help } = await runEngrenage(root, "--help", "--plumbing");

      expect(help).toContain("Greets through an alias.");

      const { stdout } = await runEngrenage(root, "greet");

      expect(stdout).toContain("program aliased");
    },
  );

  test(
    "an executable-only program importing a generated alias runs in its spawned process",
    { timeout: binaryTimeout },
    async () => {
      const { root } = await createAliasedProject();

      const { stdout } = await runEngrenage(root, "shout");

      expect(stdout).toContain("executable aliased");
    },
  );
});
