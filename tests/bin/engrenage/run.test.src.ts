import { cpSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, test } from "vitest";

import { extendoModule } from "#tests/constants.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { useEngrenageProgram } from "#tests/helpers/useEngrenageProgram.ts";

const { run, printed } = useEngrenageProgram();

function useScripts() {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({ name: "project", type: "module" }),
    "engrenage.config.ts": "export default {};\n",
    "scripts/seeds/index.ts": 'export const shared = "shared";\n',
    "scripts/pnpm/program.ts": `import { command, program } from "${extendoModule}";

export default program({
  root: command({
    name: "script",
    description: "Runs the project script.",
    action() {
      return Promise.resolve(() => {
        process.exitCode = 7;
      });
    },
  }),
});
`,
  });

  mockCwd(project.root);
}

const extendoDirectory = fileURLToPath(new URL("../", extendoModule));

function useOtherExtendo() {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({ name: "project", type: "module" }),
    "engrenage.config.ts": "export default {};\n",
    "scripts/greet/program.ts": `import {
  argument,
  command,
  CommandUsageError,
  getRunContext,
  program,
} from "@auaust/extendo";
import { lineEntry } from "@auaust/extendo/reports";

export default program({
  root: command({
    name: "greet",
    arguments: [argument({ name: "name", description: "who to greet" })],
    action(name) {
      if (name === "nobody") {
        throw new CommandUsageError("nobody to greet");
      }

      getRunContext().reporter.log(lineEntry(\`Hello \${name}\`));
    },
  }),
});
`,
  });

  const copy = project.resolve("node_modules/@auaust/extendo");

  cpSync(`${extendoDirectory}dist`, `${copy}/dist`, { recursive: true });

  const manifest = readFileSync(`${extendoDirectory}package.json`, "utf-8");

  project.write(
    "node_modules/@auaust/extendo/package.json",
    manifest.replace(/"version": "[^"]+"/u, '"version": "0.0.999"'),
  );

  mockCwd(project.root);
}

describe("engrenage run", () => {
  test("runs a program resolving another extendo version, with its run context, reports and usage errors", async () => {
    useOtherExtendo();

    await run("run", "greet", "Ada");

    expect(printed()).toContain("Hello Ada");
    expect(process.exitCode).toBeUndefined();

    await run("run", "greet", "nobody");

    expect(printed()).toContain("nobody to greet");
    expect(printed()).not.toContain("ENGRENAGE_DEBUG");
    expect(process.exitCode).toBe(1);
  });

  test("runs a script named like a built-in, which a bare name keeps", async () => {
    useScripts();

    await run("pnpm");

    expect(printed()).toContain("Manage the pnpm version of the project.");
    expect(process.exitCode).not.toBe(7);

    process.exitCode = undefined;

    await run("run", "pnpm");

    expect(process.exitCode).toBe(7);
  });

  test("lists the programs on --plumbing, never the domains they share", async () => {
    useScripts();

    await run("--help");

    expect(printed()).not.toContain("Runs the project script.");

    await run("--help", "--plumbing");

    expect(printed()).toContain("Runs the project script.");
    expect(printed()).not.toContain("seeds");
    expect(printed()).not.toContain("failed to load");
    expect(process.exitCode).toBeUndefined();
  });

  test("names a command neither a built-in nor a script provides", async () => {
    useScripts();

    await run("nope");

    expect(printed()).toContain("unknown command 'nope'");
    expect(process.exitCode).toBe(1);
  });
});
