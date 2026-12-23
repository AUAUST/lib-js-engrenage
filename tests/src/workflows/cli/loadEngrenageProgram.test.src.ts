import { execFile, execFileSync } from "node:child_process";
import { symlinkSync } from "node:fs";
import { promisify } from "node:util";

import { number, object, optional, parse, string } from "valibot";
import { afterEach, describe, expect, test, vi } from "vitest";

import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createBuiltCheckout } from "#tests/helpers/createBuiltCheckout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadEngrenageProgram } from "#workflows/cli";

const execute = promisify(execFile);

const surfaces = {
  extendo: import.meta.resolve("@auaust/extendo"),
  launch: import.meta.resolve("@auaust/extendo/launch"),
  workflows: import.meta.resolve("#workflows/cli"),
};

const store = "node_modules/.pnpm/fixture/node_modules/fixture";
const installed = "../.pnpm/fixture/node_modules/fixture";

const manifest = JSON.stringify({
  name: "fixture",
  type: "module",
  exports: { ".": "./dist/index.mjs" },
});

const failure = new Error("src is broken");

const probe = `try {
  await import(process.argv[2]);
} catch (error) {
  const { name, message, stack, code, url } = error;
  console.log(JSON.stringify({ name, message, stack, code, url }));
}
`;

const loadFailureSchema = object({
  name: string(),
  message: string(),
  stack: string(),
  code: optional(string()),
  url: optional(string()),
});

function createStaleProject(barrel: string, files: Record<string, string>) {
  const project = createTemporaryProject({
    "package.json": '{ "type": "module", "imports": { "#src/*": "./src/*.ts" } }',
    "probe.mjs": probe,
    "src/d/utils/a.ts": "export const a = 1;\n",
    "src/d/index.ts": `// @barrel utils\n${barrel}// @end\n`,
    ...files,
  });

  mockCwd(project.root);

  function load(entry: string): Error {
    const output = execFileSync(
      process.execPath,
      [project.resolve("probe.mjs"), project.resolve(entry)],
      { encoding: "utf-8" },
    );

    const {
      name,
      ...properties
    } = parse(loadFailureSchema, JSON.parse(output));

    return Object.assign(
      name === "SyntaxError" ? new SyntaxError() : new Error(),
      properties,
    );
  }

  return { load };
}

function run(): Promise<never> {
  return Promise.reject(failure);
}

function createExecutable(copy: string) {
  return `import { command, getRunContext } from ${JSON.stringify(surfaces.extendo)};
import { launch } from ${JSON.stringify(surfaces.launch)};
import { loadEngrenageProgram } from ${JSON.stringify(surfaces.workflows)};

function print(name) {
  return command({
    name,
    action: () => Promise.resolve(() => console.log(${JSON.stringify(copy)})),
  });
}

await launch(() => loadEngrenageProgram("cli", import.meta.url, async () => {
  return {
    root: command({
      name: "cli",
      subcommands: [
        print("link"),
        print("other"),
        command({
          name: "configured",
          options: [async () => () => (getRunContext(), [])],
          action: () => Promise.resolve(() => console.log(${JSON.stringify(copy)})),
        }),
      ],
    }),
    linkManagement: [["link"]],
  };
}), { compileCache: false });
`;
}

// @debt builds the linked-checkout fixture `prepareLinkedRun.test.src.ts` builds too, which jscpd reports as a clone
async function runInstalled(
  linked: boolean,
  { command = "other", stale = false, library = false } = {},
) {
  const { checkout, commit } = await createBuiltCheckout(
    {
      "package.json": manifest,
      "src/index.ts": "export {};\n",
      "dist/index.mjs": "export {};\n",
      "dist/bin/cli.mjs": createExecutable("checkout build"),
    },
    ["package.json", "src/index.ts"],
  );

  const consumer = createTemporaryProject({
    "package.json": JSON.stringify({ name: "app", type: "module" }),
    [`${store}/package.json`]: manifest,
    [`${store}/dist/index.mjs`]: "export {};\n",
    [`${store}/dist/bin/cli.mjs`]: createExecutable("installed build"),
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

  if (library) {
    const { root } = createTemporaryProject({
      "package.json": JSON.stringify({ name: "library" }),
    });

    consumer.write(
      ".config/engrenage/links.json",
      JSON.stringify({
        library: {
          package: "library",
          directory: root,
          installed,
        },
      }),
    );

    symlinkSync(root, consumer.resolve("node_modules/library"));
  }

  if (stale) {
    checkout.write("src/index.ts", "export const changed = true;\n");

    commit();
  }

  const { stdout, stderr, code } = await execute(
    process.execPath,
    [consumer.resolve(`${store}/dist/bin/cli.mjs`), command],
    {
      cwd: consumer.root,
      env: { ...process.env, NODE_OPTIONS: undefined },
    },
  ).then(
    (output) => {
      return { ...output, code: 0 };
    },
    (error: unknown) => {
      return parse(
        object({
          stdout: string(),
          stderr: string(),
          code: number(),
        }),
        error,
      );
    },
  );

  return {
    printed: stdout.trim().split("\n").at(-1),
    stderr,
    code,
    checkout,
  };
}

describe("loadEngrenageProgram", () => {
  afterEach(() => {
    process.exitCode = undefined;
    vi.restoreAllMocks();
  });

  test.each([
    {
      stale: "a barrel listing a deleted module prints the line to delete, past a line naming a module of the same name",
      barrel: 'export { a } from "#src/d/utils/a";\nexport { kept } from "#src/e/gone";\nexport { gone } from "#src/d/utils/gone";\n',
      files: {
        "src/e/gone.ts": "export const kept = 1;\n",
        "src/main.ts": 'import { a } from "#src/d/index";\n\nvoid a;\n',
      },
      message: 'The barrel src/d/index.ts lists src/d/utils/gone.ts, which does not exist; the barrel is loaded before `engrenage sync` can regenerate it, so fix it by hand: delete `export { gone } from "#src/d/utils/gone";`',
    },
    {
      stale: "a barrel missing an export names the importer and the barrel",
      barrel: 'export { a } from "#src/d/utils/a";\n',
      files: {
        "src/d/utils/b.ts": "export const b = 1;\n",
        "src/main.ts": 'import { a, b } from "#src/d/index";\n\nvoid [a, b];\n',
      },
      message: 'src/main.ts imports `b` from "#src/d/index", but the barrel src/d/index.ts does not export it yet',
    },
  ])(
    "a program failing to load on $stale, naming its program's debug variable",
    async ({ barrel, files, message }) => {
      const { load } = createStaleProject(barrel, files);

      const failed = load("src/main.ts");

      const error = vi.spyOn(process.stderr, "write").mockImplementation(() => {
        return true;
      });

      await loadEngrenageProgram("program", import.meta.url, () => {
        return Promise.reject(failed);
      });

      expect(process.exitCode).toBe(1);
      expect(String(error.mock.calls[0]?.[0])).toContain(message);

      expect(String(error.mock.calls[0]?.[0])).toContain(
        "\nSet PROGRAM_DEBUG=1",
      );
    },
  );

  test("a program failing to load on a missing module a hand-written file imports rethrows", async () => {
    const {
      load,
    } = createStaleProject('export { a } from "#src/d/utils/a";\n', {
      "src/main.ts": 'import { gone } from "#src/d/utils/gone";\n\nvoid gone;\n',
    });

    const failed = load("src/main.ts");

    await expect(
      loadEngrenageProgram("program", import.meta.url, () => {
        return Promise.reject(failed);
      }),
    ).rejects.toBe(failed);
  });

  test("any other load failure rethrows", async () => {
    await expect(
      loadEngrenageProgram("program", import.meta.url, run),
    ).rejects.toBe(failure);
  });

  test(
    "runs the linked checkout's build instead of the installed build",
    { timeout: binaryTimeout },
    async () => {
      expect((await runInstalled(true)).printed).toBe("checkout build");
    },
  );

  test(
    "runs the installed build without a link",
    { timeout: binaryTimeout },
    async () => {
      expect((await runInstalled(false)).printed).toBe("installed build");
    },
  );

  test(
    "runs only the link management of a stale linked checkout, in the installed build",
    { timeout: binaryTimeout },
    async () => {
      expect(
        (await runInstalled(true, { command: "link", stale: true })).printed,
      ).toBe("installed build");

      const {
        printed,
        stderr,
        checkout,
      } = await runInstalled(true, { stale: true });

      expect(printed).toBe("");

      expect(stderr).toContain(
        `The build of the checkout ${checkout.root} linked to fixture, from commit `,
      );

      expect(stderr).toContain(
        "run `pnpm build` in it, or `engrenage link --remove fixture` to run the installed package",
      );

      expect(stderr).not.toContain("    at ");
    },
  );

  test(
    "warns once of another linked checkout whose build is unrecorded and runs on, link management reporting it itself",
    { timeout: binaryTimeout },
    async () => {
      const {
        printed,
        stderr,
        code,
      } = await runInstalled(false, { library: true });

      expect({ printed, code }).toEqual({
        printed: "installed build",
        code: 0,
      });

      expect(stderr.match(/linked to library has no record/gu)).toHaveLength(1);

      expect(
        (await runInstalled(false, { command: "link", library: true })).stderr,
      ).toBe("");
    },
  );

  test(
    "reports a stale linked checkout without a stack trace for a command whose options read the run context",
    { timeout: binaryTimeout },
    async () => {
      const {
        printed,
        stderr,
      } = await runInstalled(true, { command: "configured", stale: true });

      expect(printed).toBe("");

      expect(stderr).toContain(
        "is older than its sources committed up to HEAD",
      );

      expect(stderr).not.toContain("    at ");
    },
  );
});
