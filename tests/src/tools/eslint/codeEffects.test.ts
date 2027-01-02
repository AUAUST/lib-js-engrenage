import { describe, expect, test } from "vitest";

import { createRolePreset } from "@auaust/engrenage/roles";

import { createEffectsLinter } from "#tests/helpers/createEffectsLinter.ts";
import { renderInvokedImport } from "#tests/helpers/renderInvokedImport.ts";

const observing = createRolePreset({
  name: "observing",
  exports: "named-match",
  effects: { evaluation: "confined", invocation: "observing" },
});

const printing = createRolePreset({
  name: "printing",
  exports: "named-match",
  effects: "printing",
});

const computing = createRolePreset({
  name: "computing",
  exports: "named-match",
  effects: "pure",
});

const utility = "src/project/feature/utils/own.ts";

const constants = "src/project/feature/constants.ts";

const handler = "src/project/feature/handlers/run.ts";

const act = 'import { act } from "#foundation/base/index.ts";\n\n';

describe("effects of a module's own code", () => {
  test("hold a tagged function's own body to its tag and charge its tag to invokers", async () => {
    const lint = await createEffectsLinter({
      roles: [observing()],
    });

    const read = 'import { read } from "#project/feature/observing/read.ts";\n\n';

    expect(
      await lint(
        handler,
        `${read}/**\n * @pure\n */\nexport function value() {\n  return () => read();\n}\n`,
      ),
    ).toEqual([]);

    expect(
      await lint(
        handler,
        `${read}/**\n * @pure\n */\nexport function value() {\n  return read();\n}\n`,
      ),
    ).toEqual([
      expect.stringContaining("the level its effect doc tag declares (pure)"),
    ]);

    expect(
      await lint(
        handler,
        renderInvokedImport("#foundation/base/index.ts", "define"),
      ),
    ).toEqual([]);
  });

  test("report a tag above its role's invocation ceiling", async () => {
    const lint = await createEffectsLinter();

    expect(
      await lint(
        utility,
        "/**\n * @effectful\n */\nexport const own = () => {};\n",
      ),
    ).toEqual([
      expect.stringContaining("tags a function, class or binding effectful"),
    ]);

    expect(
      await lint(
        utility,
        "function wrap() {\n  return () => {};\n}\n\n/**\n * @effectful\n */\nexport const own = wrap();\n",
      ),
    ).toEqual([
      expect.stringContaining("tags a function, class or binding effectful"),
    ]);

    expect(
      await lint(
        utility,
        "function wrap() {\n  return () => {};\n}\n\n/**\n * @effectful\n */\nexport default wrap();\n",
      ),
    ).toEqual([
      expect.stringContaining("tags a function, class or binding effectful"),
    ]);

    expect(
      await lint(
        utility,
        "/**\n * @effect pure\n */\nexport function own() {}\n",
      ),
    ).toEqual([]);
  });

  test("rank the globals a module references, through host aliases too", async () => {
    const lint = await createEffectsLinter({
      environments: 'src: { execution: { globals: "node", syntax: 24 } }',
      roles: [observing(), computing()],
    });

    expect(
      await lint(
        constants,
        'export const direct = fetch("/");\nexport const aliased = globalThis.fetch("/");\n',
      ),
    ).toEqual([
      expect.stringContaining("(effectful)"),
      expect.stringContaining("`globalThis.fetch`"),
    ]);

    const reading = "src/project/feature/observing/read.ts";

    expect(
      await lint(
        reading,
        "export function read() {\n  return process.env.HOME;\n}\n",
      ),
    ).toEqual([]);

    expect(
      await lint(reading, "export function read() {\n  process.exit(1);\n}\n"),
    ).toEqual([expect.stringContaining("`process.exit`")]);

    const computed = "src/project/feature/computing/now.ts";

    expect(
      await lint(
        computed,
        "export function now() {\n  return Date.now();\n}\n",
      ),
    ).toEqual([expect.stringContaining("(observing) during invocation")]);

    expect(
      await lint(
        computed,
        "export function now(name: string) {\n  return Math.max(1, 2) + String(globalThis[name]);\n}\n",
      ),
    ).toEqual([]);

    const passed = "export const random = Math.random;\nexport const now = globalThis.Date.now;\nexport const schedule = setTimeout;\n";

    expect(await lint(constants, passed)).toEqual([]);

    expect(
      await lint(constants, passed, "batiment/import-effect-hints"),
    ).toEqual([
      expect.stringContaining("passes `Math.random`"),
      expect.stringContaining("passes `globalThis.Date.now`"),
      expect.stringContaining("passes `setTimeout`"),
    ]);

    expect(
      await lint(constants, "export const home = process.env.HOME;\n"),
    ).toEqual([expect.stringContaining("`process.env.HOME`")]);
  });

  test("rank configured globals, and charge the fallback to globals no library declares", async () => {
    const reading = "export function own() {\n  return shopify.i18n.locale;\n}\n";

    const strict = await createEffectsLinter({
      effects: 'fallback: { project: "effectful" }',
    });

    expect(await strict(utility, reading)).toEqual([
      expect.stringContaining("`shopify.i18n.locale`"),
    ]);

    expect(
      await strict(
        utility,
        "export function own() {\n  return nowhere.value;\n}\n",
      ),
    ).toEqual([expect.stringContaining("the global `nowhere`")]);

    expect(
      await strict(
        utility,
        "export function own(value: unknown) {\n  packaged.write();\n\n  return [JSON.stringify(value), globalThis, undefined];\n}\n",
      ),
    ).toEqual([]);

    const ranked = await createEffectsLinter({
      effects: 'fallback: { project: "effectful" }, globals: { "shopify.i18n": "pure" }',
    });

    expect(await ranked(utility, reading)).toEqual([]);
  });

  test("charge a write the level of the state it changes, by position", async () => {
    const lint = await createEffectsLinter({
      environments: 'src: { execution: { globals: "node", syntax: 24 } }',
      roles: [observing(), printing(), computing()],
    });

    const printed = "src/project/feature/printing/print.ts";
    const read = "src/project/feature/observing/read.ts";
    const computed = "src/project/feature/computing/now.ts";

    for (const [file, source, level] of [
      [
        printed,
        "export function print(box: { x: number }) {\n  box.x = 1;\n}\n",
        "confined",
      ],
      [
        printed,
        "export function print() {\n  let n = 0;\n  return () => {\n    n = 1;\n  };\n}\n",
        "confined",
      ],
      [
        printed,
        "const box = { x: 0 };\n\nexport function print() {\n  box.x = 1;\n}\n",
        "confined",
      ],
      [
        read,
        "export const box = { x: 0 };\n\nexport function read() {\n  box.x = 1;\n}\n",
        "effectful",
      ],
      [
        read,
        'export function read() {\n  process.env.X = "1";\n}\n',
        "effectful",
      ],
      [
        read,
        'import { env } from "node:process";\n\nexport function read() {\n  env.X = "1";\n}\n',
        "effectful",
      ],
      [read, "export function read() {\n  undeclared.x = 1;\n}\n", "effectful"],
      [
        printed,
        "export class print {\n  x = 0;\n\n  set() {\n    this.x = 1;\n  }\n}\n",
        "confined",
      ],
      [
        printed,
        "export class print {\n  static x = 0;\n\n  static set() {\n    this.x = 1;\n  }\n}\n",
        "confined",
      ],
      [computed, "globalThis.x = 1;\n", "effectful"],
    ] as const) {
      expect(await lint(file, source)).toEqual([
        expect.stringContaining(`(${level})`),
      ]);
    }

    expect(
      await lint(
        computed,
        "const box = { x: 0 };\nbox.x = 1;\n\nexport class Now {\n  x = 0;\n\n  constructor() {\n    this.x = 1;\n    let n = 0;\n    n += 1;\n    const list: number[] = [];\n    list.push(n);\n  }\n}\n",
      ),
    ).toEqual([]);

    for (const target of ["for (x.y of list) {\n  }", "[x.y] = list;"]) {
      expect(
        await lint(
          computed,
          `export function now(x: { y: number }, list: [number]) {\n  ${target}\n}\n`,
        ),
      ).toEqual([expect.stringContaining("(confined) during invocation")]);
    }

    expect(
      await lint(
        computed,
        "export function now(options: { list: { x: number }[] }, a: { x: number }, b: { x: number }) {\n  const { list } = options;\n\n  for (const item of list) {\n    item.x = 1;\n  }\n\n  (a.x > 0 ? a : b).x = 1;\n}\n",
      ),
    ).toEqual([expect.stringContaining("`item.x`")]);

    expect(
      await lint(
        computed,
        "function makeLogger() {\n  return { log: (value: unknown) => value };\n}\n\nconst console = makeLogger();\nconsole.log = (value) => value;\n",
      ),
    ).toEqual([]);

    expect(
      await lint(
        computed,
        "export function now(start: number) {\n  return () => {\n    start += 1;\n\n    return start;\n  };\n}\n\nexport const next = now(0);\n",
      ),
    ).toEqual([expect.stringContaining("(confined) during invocation")]);
  });

  test("charge reading a variable another function declares, and a ranked member of an import", async () => {
    const lint = await createEffectsLinter({
      roles: [observing(), computing()],
    });

    expect(
      await lint(utility, "let n = 0;\n\nexport const own = () => ++n;\n"),
    ).toEqual([
      expect.stringContaining(
        "`n` from its module's unexported state (observing)",
      ),
    ]);

    expect(
      await lint(
        utility,
        "const cache: Record<string, number> = {};\n\nfunction compute(key: string) {\n  return key.length;\n}\n\nexport const own = (key: string) => (cache[key] ??= compute(key));\n",
      ),
    ).toEqual([]);

    expect(
      await lint(
        utility,
        'export function own(s: string) {\n  let buffer = "";\n\n  const flush = () => {\n    const out = buffer;\n\n    buffer = "";\n\n    return out;\n  };\n\n  for (const c of s) buffer += c;\n\n  return flush();\n}\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        utility,
        "export function own() {\n  let n = 0;\n\n  const get = () => n;\n\n  return () => get();\n}\n",
      ),
    ).toEqual([
      expect.stringContaining(
        "`n` from a variable of an enclosing function (observing)",
      ),
    ]);

    const home = 'import { env } from "node:process";\n\nexport function now() {\n  return env.HOME;\n}\n';

    expect(await lint("src/project/feature/computing/now.ts", home)).toEqual([
      expect.stringContaining("`env.HOME`"),
    ]);

    expect(await lint("src/project/feature/observing/read.ts", home)).toEqual(
      [],
    );

    const stderr = 'import { stderr } from "node:process";\n\nexport const cork = stderr.cork;\nexport const columns = stderr.columns;\n';

    expect(await lint(constants, stderr)).toEqual([
      expect.stringContaining("`stderr.columns`"),
    ]);

    expect(
      await lint(constants, stderr, "batiment/import-effect-hints"),
    ).toEqual([expect.stringContaining("passes `stderr.cork`")]);
  });

  test("hint at effects lint cannot prove, reporting none as an error", async () => {
    const lint = await createEffectsLinter({ roles: [computing()] });

    const hints = "batiment/import-effect-hints";

    const factory = `${act}/**\n * @pure\n */\nexport function value() {\n  return () => act();\n}\n`;

    expect(await lint(handler, factory)).toEqual([]);

    expect(await lint(handler, factory, hints)).toEqual([
      expect.stringContaining("created inside one tagged pure invokes `act`"),
    ]);

    const passing = 'import { act, helper } from "#foundation/base/index.ts";\n\nfunction register(fn: () => void) {\n  return fn;\n}\n\nregister(act);\nregister(helper);\n';

    expect(await lint(utility, passing)).toEqual([]);

    expect(await lint(utility, passing, hints)).toEqual([
      expect.stringContaining("passes `act`"),
    ]);

    const computed = "src/project/feature/computing/now.ts";
    const hidden = "function pick(value: { x: number }) {\n  return value;\n}\n\nexport function now(param: { x: number }) {\n  const target = pick(param);\n  const fresh = { x: 0 };\n\n  target.x = 1;\n  fresh.x = 1;\n}\n";

    expect(await lint(computed, hidden)).toEqual([]);

    expect(await lint(computed, hidden, hints)).toEqual([
      expect.stringContaining("writes `target.x`"),
    ]);

    const rootless = "function pick(value: { x: number }) {\n  return value;\n}\n\nclass Box {\n  x = 0;\n}\n\nexport function now(param: { x: number }, other: { x: number }) {\n  pick(param).x = 1;\n  (param.x > 0 ? param : other).x = 1;\n  new Box().x = 1;\n}\n";

    expect(await lint(computed, rootless)).toEqual([]);

    expect(await lint(computed, rootless, hints)).toEqual([
      expect.stringContaining("writes `pick(param).x`"),
      expect.stringContaining("writes `(param.x > 0 ? param : other).x`"),
    ]);
  });

  test("refuse module state written once exports are invoked outside a stateful role", async () => {
    const lint = await createEffectsLinter();

    const rule = "batiment/module-state";

    const stateful = [
      "let count = 0;\n\nexport function run() {\n  count += 1;\n}\n",
      "const seen = new Map<string, number>();\n\nexport function run(key: string) {\n  seen.set(key, 1);\n}\n",
      "const cache: Record<string, number> = {};\n\nexport function run(key: string) {\n  cache[key] ??= key.length;\n}\n",
    ];

    for (const source of stateful) {
      expect(await lint(handler, source, rule)).toEqual([
        expect.stringContaining("keeps state across their calls"),
      ]);

      expect(await lint(utility, source, rule)).toHaveLength(1);

      expect(
        await lint("src/project/feature/services/store.ts", source, rule),
      ).toEqual([]);
    }

    expect(
      await lint(
        handler,
        'const registry = new Map<string, number>();\n\nregistry.set("a", 1);\n\nexport function run(key: string) {\n  const local = new Set<string>();\n\n  local.add(key);\n\n  return registry.get(key);\n}\n',
        rule,
      ),
    ).toEqual([]);
  });

  test("charge a built-in collection's mutating call as a write of its owner", async () => {
    const lint = await createEffectsLinter({ roles: [computing()] });

    const computed = "src/project/feature/computing/now.ts";

    expect(
      await lint(
        computed,
        'export function now(list: number[], keys: Set<string>) {\n  list.push(1);\n  keys.has("a");\n}\n',
      ),
    ).toEqual([expect.stringContaining("(confined) during invocation")]);
  });
});
