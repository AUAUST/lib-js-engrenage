import { describe, expect, test } from "vitest";

import { createRolePreset } from "@auaust/engrenage/roles";

import { createEffectsLinter } from "#tests/helpers/createEffectsLinter.ts";
import { renderInvokedImport } from "#tests/helpers/renderInvokedImport.ts";

const utility = "src/project/feature/utils/own.ts";

const handler = "src/project/feature/handlers/run.ts";

describe("effects of evaluating imported modules", () => {
  test("charge side-effect imports and re-exports their target's evaluation, and skip unresolved specifiers", async () => {
    const lint = await createEffectsLinter();

    const boot = "#foundation/base/bootstrap/boot.ts";

    expect(await lint(utility, `import "${boot}";\n`)).toEqual([
      expect.stringContaining(`(effectful evaluation)`),
    ]);

    expect(await lint(utility, `export * from "${boot}";\n`)).toHaveLength(1);

    expect(
      await lint(utility, `export * as ns from "${boot}";\n`),
    ).toHaveLength(1);

    expect(
      await lint(utility, `export { boot } from "${boot}";\n`),
    ).toHaveLength(1);

    expect(
      await lint(
        utility,
        'export { act } from "#foundation/base/operations/act.ts";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        utility,
        renderInvokedImport("#foundation/base/operations/missing.ts", "act"),
      ),
    ).toEqual([]);

    expect(
      await lint(utility, 'import "#foundation/base/operations/missing.ts";\n'),
    ).toEqual([]);
  });

  test("report a side-effect import above the evaluation ceiling, and charge an unresolved one the fallback", async () => {
    const lint = await createEffectsLinter({
      effects: 'fallback: { project: "effectful" }',
    });

    const polyfill = 'import "#foundation/base/bootstrap/polyfill.ts";\n';

    expect(
      await lint("src/foundation/base/bootstrap/boot.ts", polyfill),
    ).toEqual([]);

    expect(await lint(utility, polyfill)).toEqual([
      expect.stringMatching(
        /imports bootstrap .*raise the role's evaluation ceiling/,
      ),
    ]);

    expect(
      await lint(utility, 'import "#foundation/base/operations/missing.ts";\n'),
    ).toEqual([expect.stringContaining("a module lint cannot rank")]);
  });

  test("load a module of an effectful-evaluation role from the package subpath src.exports exposes it at", async () => {
    const lint = await createEffectsLinter({
      exports: { "./polyfill": "src/foundation/base/bootstrap/polyfill.ts" },
    });

    const polyfill = 'import "library/polyfill";\n';

    expect(
      await lint("src/project/feature/bootstrap/start.ts", polyfill, undefined),
    ).toEqual([]);

    expect(await lint(utility, polyfill)).toEqual([
      expect.stringMatching(
        /imports bootstrap \(polyfill\.ts\) for its effect \(effectful evaluation\).*the package can expose as a subpath/,
      ),
    ]);
  });

  test("charge nothing for the imports a Vite project's bundler erases", async () => {
    const lint = await createEffectsLinter({
      effects: 'fallback: { project: "effectful" }',
      devDependencies: { vite: "*" },
    });

    expect(
      await lint(
        utility,
        'import "./styles.css";\nimport "./theme.scss";\nimport icon from "./icon.svg?url";\n\nexport const own = icon;\n',
      ),
    ).toEqual([]);

    expect(await lint(utility, 'import "./styles.js";\n')).toHaveLength(1);
  });

  test("charge the modules a Vite project's eager glob loads as static imports of them", async () => {
    const lint = await createEffectsLinter({
      effects: 'fallback: { project: "effectful" }',
      devDependencies: { vite: "*" },
    });

    async function loading(args: string) {
      return lint(
        utility,
        `export const modules = import.meta.glob(${args});\n`,
      );
    }

    const polyfill = expect.stringMatching(
      /loads bootstrap \(polyfill\.ts\) \(effectful evaluation\).*evaluation/,
    );

    const boot = expect.stringMatching(/loads bootstrap \(boot\.ts\)/);
    const relative = "../../../foundation/base/bootstrap";

    expect(await loading(`"${relative}/*.ts", { eager: true }`)).toEqual([
      boot,
      polyfill,
    ]);

    for (const args of [
      `["${relative}/*.ts", "!**/boot.ts"], { eager: true }`,
      '"./polyfill.ts", { eager: true, base: "/foundation/base/bootstrap" }',
      '"/foundation/base/bootstrap/p*.ts", { eager: true }',
      '"#foundation/base/bootstrap/p*.ts", { eager: true }',
    ]) {
      expect(await loading(args), args).toEqual([polyfill]);
    }

    expect(
      await lint(
        handler,
        `export function run() {\n  return import.meta.glob("${relative}/p*.ts", { eager: true });\n}\n`,
      ),
    ).toEqual([polyfill]);

    expect(
      await lint(
        "src/project/feature/handlers/[id]/run.ts",
        `export const modules = import.meta.glob("../${relative}/p*.ts", { eager: true });\n`,
      ),
    ).toEqual([polyfill]);

    for (const args of [
      `"${relative}/*.ts"`,
      `"${relative}/*.ts", { eager: false }`,
      `"${relative}/*.ts", { eager: true, query: "?raw", import: "default" }`,
      '"./*.ts", { eager: true }',
      '"/foundation/base/utils/*.ts", { eager: true }',
      '"/project/feature/assets/*.css", { eager: true }',
      '"/project/feature/assets/*.svg", { eager: true }',
    ]) {
      expect(await loading(args), args).toEqual([]);
    }

    expect(
      await loading('"/project/feature/assets/*.unknown", { eager: true }'),
    ).toEqual([expect.stringContaining("a module lint cannot rank")]);
  });

  test("offer to drop a reported side-effect import whose target evaluates pure", async () => {
    const lint = await createEffectsLinter({
      effects: 'levels: [{ name: "inert", purpose: "Run nothing." }, "pure", "printing", "confined", "observing", "effectful"]',
      roles: [
        createRolePreset({
          name: "inert",
          exports: "named-match",
          effects: "inert",
          nesting: 0,
        })(),
      ],
    });

    expect(
      await lint(
        "src/project/feature/inert/none.ts",
        'import "#project/feature/constants.ts";\n',
      ),
    ).toEqual([
      expect.stringContaining("(pure evaluation)"),
      expect.stringContaining("suggest: Drop the import"),
    ]);
  });
});
