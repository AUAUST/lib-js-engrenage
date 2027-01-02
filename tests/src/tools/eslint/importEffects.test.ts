import { describe, expect, test } from "vitest";

import { createRolePreset } from "@auaust/engrenage/roles";

import { createEffectsLinter } from "#tests/helpers/createEffectsLinter.ts";
import { renderInvokedImport } from "#tests/helpers/renderInvokedImport.ts";

const observing = createRolePreset({
  name: "observing",
  exports: "named-match",
  effects: { evaluation: "confined", invocation: "observing" },
});

const config = createRolePreset({
  name: "config",
  effects: "confined",
  roles: [
    {
      name: "schemas",
      file: "*Schema.ts",
      effects: "confined",
    },
    {
      name: "definers",
      file: "define*Config.ts",
      effects: "effectful",
    },
  ],
});

const utility = "src/project/feature/utils/own.ts";

const constants = "src/project/feature/constants.ts";

const handler = "src/project/feature/handlers/run.ts";

function invoking(specifier: string, name: string) {
  return `import { ${name} } from "${specifier}";\n\nexport function value() {\n  return ${name}();\n}\n`;
}

const act = 'import { act } from "#foundation/base/index.ts";\n\n';

describe("import effects", () => {
  test("charge an invocation to the position running it, and a read nothing", async () => {
    const lint = await createEffectsLinter();

    expect(
      await lint(handler, invoking("#foundation/base/index.ts", "act")),
    ).toEqual([]);

    expect(await lint(handler, `${act}export const run = act;\n`)).toEqual([]);

    const [evaluated] = await lint(
      handler,
      renderInvokedImport("#foundation/base/index.ts", "act"),
    );

    expect(evaluated).toContain("`act`");
    expect(evaluated).toContain("during evaluation");
    expect(evaluated).toContain("(confined)");

    const [
      invoked,
    ] = await lint(utility, invoking("#foundation/base/index.ts", "act"));

    expect(invoked).toContain("during invocation");
    expect(invoked).toContain("(confined)");

    expect(
      await lint(
        utility,
        renderInvokedImport("#foundation/base/index.ts", "helper"),
      ),
    ).toEqual([]);
  });

  test("charge at evaluation what a local function called there runs", async () => {
    const lint = await createEffectsLinter();

    const [message, ...rest] = await lint(
      handler,
      `${act}function setup() {\n  act();\n}\n\nfunction start() {\n  setup();\n}\n\nstart();\n`,
    );

    expect(rest).toEqual([]);
    expect(message).toContain("through `start`");
    expect(message).toContain("during evaluation");

    expect(
      await lint(
        handler,
        `${act}function create() {\n  return () => {\n    act();\n  };\n}\n\nexport const run = create();\n`,
      ),
    ).toEqual([]);

    expect(
      await lint(handler, `${act}(() => {\n  act();\n})();\n`),
    ).toHaveLength(1);
  });

  test("charge static members to evaluation and instance members to invocation", async () => {
    const lint = await createEffectsLinter();

    const [message] = await lint(
      handler,
      `${act}export class Run {\n  static value = act();\n}\n`,
    );

    expect(message).toContain("during evaluation");

    const instance = `${act}export class Run {\n  value = act();\n}\n`;

    expect(await lint(handler, instance)).toEqual([]);

    expect(await lint(utility, instance)).toEqual([
      expect.stringContaining("during invocation"),
    ]);

    expect(
      await lint(handler, `${instance}\nexport const run = new Run();\n`),
    ).toEqual([expect.stringContaining("through `Run`")]);
  });

  test("charge a dynamic import by the position running it", async () => {
    const lint = await createEffectsLinter();

    const boot = "#foundation/base/bootstrap/boot.ts";

    expect(
      await lint(
        handler,
        `export async function run() {\n  return import("${boot}");\n}\n`,
      ),
    ).toEqual([]);

    const messages = await lint(
      handler,
      `export const run = import("${boot}");\n`,
    );

    expect(messages).toEqual([
      expect.stringContaining("(effectful evaluation)"),
    ]);

    const strict = await createEffectsLinter({
      effects: 'fallback: { project: "effectful" }',
    });

    const loading = "export function run(name: string) {\n  return import(name);\n}\n";

    expect(await strict(handler, loading)).toEqual([]);
    expect(await strict(utility, loading)).toHaveLength(1);
    expect(await lint(utility, loading)).toEqual([]);
  });

  test("charge only the exports a dynamic import's module is seen invoking", async () => {
    const lint = await createEffectsLinter();

    const base = "#foundation/base/index.ts";

    function within(body: string) {
      return `export async function own() {\n  ${body}\n}\n`;
    }

    expect(
      await lint(
        utility,
        within(
          'return (await import("#foundation/program/index.ts")).default;',
        ),
      ),
    ).toEqual([]);

    for (const body of [
      `return (await import("${base}")).act();`,
      `const { act: run } = await import("${base}");\n\n  return run();`,
      `const module = await import("${base}");\n\n  return module.act();`,
      `const { helper, ...rest } = await import("${base}");\n\n  return rest.act();`,
    ]) {
      expect(await lint(utility, within(body))).toEqual([
        expect.stringContaining("from operations (act.ts) (effectful)"),
      ]);
    }

    expect(
      await lint(utility, within(`return (await import("${base}")).helper();`)),
    ).toEqual([]);

    const escaping = within(`return import("${base}");`);

    expect(await lint(utility, escaping)).toEqual([]);

    expect(
      await lint(utility, escaping, "batiment/import-effect-hints"),
    ).toEqual([expect.stringContaining("passes `act`")]);
  });

  test("charge a barrel's evaluation ceiling and rank a namespace import's members", async () => {
    const lint = await createEffectsLinter();

    for (const specifier of [
      "#foundation/base/index.ts",
      "#foundation/base/entry.ts",
    ]) {
      const namespace = `import * as base from "${specifier}";\n\n`;

      expect(
        await lint(utility, `${namespace}export const run = base;\n`),
      ).toEqual([]);

      expect(
        await lint(utility, `${namespace}export const run = base.helper();\n`),
      ).toEqual([]);

      expect(
        await lint(utility, `${namespace}export const run = base.act();\n`),
      ).toEqual([expect.stringContaining("`base.act`")]);
    }
  });

  test("follow bindings through a lower layer's index.ts and rank node builtins", async () => {
    const lint = await createEffectsLinter();

    expect(
      await lint(utility, renderInvokedImport("node:path", "join")),
    ).toEqual([]);

    expect(
      await lint(utility, renderInvokedImport("node:console", "log")),
    ).toEqual([]);

    expect(
      await lint(utility, renderInvokedImport("node:fs", "readFileSync")),
    ).toHaveLength(1);

    expect(
      await lint(
        constants,
        'import { writeFileSync } from "node:fs";\n\nexport const value = writeFileSync;\n',
      ),
    ).toEqual([]);
  });

  test("ranks a module named like the index file in a role without index as the role's module", async () => {
    const lint = await createEffectsLinter();

    expect(
      await lint(
        "src/project/feature/utils/index.ts",
        renderInvokedImport("#foundation/base/operations/act.ts", "act"),
      ),
    ).toHaveLength(1);
  });

  test("order levels by index, accept inserted levels and reject misplaced defaults", async () => {
    const lint = await createEffectsLinter();

    expect(
      await lint(
        constants,
        renderInvokedImport("#project/feature/utils/own.ts", "own"),
      ),
    ).toHaveLength(2);

    const inserted = await createEffectsLinter({
      effects: 'levels: ["pure", { name: "logging", purpose: "Write logs." }, "printing", "confined", "observing", "effectful"]',
      roles: [
        createRolePreset({
          name: "logging",
          exports: "named-match",
          effects: "logging",
          nesting: 0,
        })(),
      ],
    });

    const trace = renderInvokedImport(
      "#project/feature/logging/trace.ts",
      "trace",
    );

    expect(await inserted(utility, trace)).toEqual([]);
    expect(await inserted(constants, trace)).toHaveLength(2);

    await expect(
      createEffectsLinter({
        effects: 'levels: ["confined", "pure", "effectful"]',
      }),
    ).rejects.toThrow("effect levels");
  });

  test("judge against the invocation ceiling of a role stating its ceilings apart", async () => {
    const lint = await createEffectsLinter({
      roles: [observing()],
    });

    const read = "src/project/feature/observing/read.ts";

    expect(
      await lint(read, invoking("#foundation/base/index.ts", "helper")),
    ).toEqual([]);

    const [
      message,
    ] = await lint(read, invoking("#foundation/base/index.ts", "act"));

    expect(message).toContain("(observing)");
  });

  test("rank external modules by configured entry, with an opt-in packages fallback the project fallback leaves unset", async () => {
    const ranked = await createEffectsLinter({
      effects: 'modules: { "my-db": "effectful" }',
    });

    expect(
      await ranked(utility, renderInvokedImport("my-db", "connect")),
    ).toHaveLength(1);

    expect(await ranked(utility, 'import "my-db";\n')).toEqual([]);

    const evaluating = await createEffectsLinter({
      effects: 'modules: { "my-db": { level: "pure", evaluation: "effectful" } }',
    });

    expect(await evaluating(utility, 'import "my-db";\n')).toEqual([
      expect.stringContaining("(effectful evaluation)"),
    ]);

    const open = await createEffectsLinter();

    expect(
      await open(utility, renderInvokedImport("my-db", "connect")),
    ).toEqual([]);

    const strict = await createEffectsLinter({
      effects: 'fallback: { packages: "effectful" }',
    });

    expect(
      await strict(utility, renderInvokedImport("my-db", "connect")),
    ).toHaveLength(2);

    const project = await createEffectsLinter({
      effects: 'fallback: { project: "effectful" }',
    });

    expect(
      await project(utility, renderInvokedImport("my-db", "connect")),
    ).toEqual([]);

    const listed = await createEffectsLinter({
      effects: 'fallback: { packages: "effectful" }, modules: { valibot: "pure" }',
    });

    expect(
      await listed(utility, renderInvokedImport("valibot", "string")),
    ).toEqual([]);
  });

  test("ranks named, renamed, default and namespace bindings independently", async () => {
    const roles = [
      createRolePreset({
        name: "observing",
        effects: "observing",
        nesting: 0,
      })(),
    ];

    const read = "src/project/feature/observing/read.ts";

    const lint = await createEffectsLinter({ roles });

    expect(
      await lint(read, renderInvokedImport("node:fs", "readFileSync")),
    ).toEqual([]);

    expect(
      await lint(read, renderInvokedImport("node:fs", "writeFileSync")),
    ).toHaveLength(1);

    expect(
      await lint(
        read,
        'import * as fs from "node:fs";\nexport const read = fs.writeFileSync();\n',
      ),
    ).toHaveLength(1);

    const configured = await createEffectsLinter({
      roles,
      effects: 'modules: { "my-db": { level: "effectful", symbols: { default: "pure", readFileSync: "observing" } } }',
    });

    expect(
      await configured(
        constants,
        'import value from "my-db";\nexport const run = value();\n',
      ),
    ).toEqual([]);

    expect(
      await configured(read, renderInvokedImport("my-db", "readFileSync")),
    ).toEqual([]);

    expect(
      await configured(
        read,
        'import { readFileSync as renamed } from "my-db";\nexport const read = renamed();\n',
      ),
    ).toEqual([]);

    expect(
      await configured(read, renderInvokedImport("my-db", "connect")),
    ).toHaveLength(1);

    expect(
      await configured(
        read,
        'import * as db from "my-db";\nexport const read = db.connect();\n',
      ),
    ).toHaveLength(1);
  });

  test("rank a file at a role's root by the nested role its name matches", async () => {
    const lint = await createEffectsLinter({ roles: [config()] });

    const run = renderInvokedImport("#foundation/base/index.ts", "act");

    expect(
      await lint("src/project/feature/config/featureSchema.ts", run),
    ).toHaveLength(1);

    expect(
      await lint("src/project/feature/config/defineFeatureConfig.ts", run),
    ).toEqual([]);
  });
});
