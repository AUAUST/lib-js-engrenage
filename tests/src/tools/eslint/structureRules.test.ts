import { ESLint } from "eslint";
import { describe, expect, test } from "vitest";

import { defineEslintConfig } from "@auaust/engrenage/eslint";
import { entry } from "@auaust/engrenage/roles";
import { find, includes } from "@auaust/toolkit/array";

import { createProjectLinter } from "#tests/helpers/createProjectLinter.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";

const source = "console.log(1);\nalert(1);\n";

const off = 0;
const warn = 1;
const error = 2;

const checkedRole = '{ name: "checked", rules: { "no-console": "error", "no-alert": "error" } }';

async function createLinter(
  config: string,
  files: Readonly<Record<string, string>>,
) {
  const { lint } = await createProjectLinter(
    `export default { preset: "library", ${config} };\n`,
    files,
  );

  return async (file: string) => {
    const messages = await lint(
      file,
      (ruleId) => includes(["no-console", "no-alert"], ruleId),
      source,
    );

    function severityOf(rule: string) {
      return find(messages, ({ ruleId }) => ruleId === rule)?.severity ?? off;
    }

    return {
      console: severityOf("no-console"),
      alert: severityOf("no-alert"),
    };
  };
}

describe("rules set on namespaces and domains", () => {
  test("the innermost member setting a rule wins, each other rule still applying", async () => {
    const lint = await createLinter(
      `src: { structure: {
        rules: { "no-console": "off", "no-alert": "off" },
        namespaces: { group: { domains: { feature: { rules: { "no-console": "error" } } } } },
      } }`,
      {
        "src/other/index.ts": "export {};\n",
        "src/group/.namespace.json": '{ "rules": { "no-console": "warn", "no-alert": "warn" } }',
        "src/group/sibling/index.ts": "export {};\n",
        "src/group/feature/index.ts": "export {};\n",
        "src/group/feature/quiet/.domain.json": '{ "rules": { "no-console": "off" } }',
        "src/group/feature/quiet/index.ts": "export {};\n",
        "src/group/feature/strict/.domain.json": '{ "rules": { "no-alert": "error" } }',
        "src/group/feature/strict/index.ts": "export {};\n",
      },
    );

    expect(await lint("src/other/index.ts")).toEqual({
      console: off,
      alert: off,
    });

    expect(await lint("src/group/sibling/index.ts")).toEqual({
      console: warn,
      alert: warn,
    });

    expect(await lint("src/group/feature/index.ts")).toEqual({
      console: error,
      alert: warn,
    });

    expect(await lint("src/group/feature/quiet/index.ts")).toEqual({
      console: off,
      alert: warn,
    });

    expect(await lint("src/group/feature/strict/index.ts")).toEqual({
      console: error,
      alert: error,
    });
  });

  test("a domain's rule wins over its role's, whose other rules still apply", async () => {
    const roles = renderCodeRoles(entry()).slice(0, -1);

    const lint = await createLinter(
      `src: { roles: ${roles}, ${checkedRole}] }`,
      {
        "src/feature/.domain.json": '{ "rules": { "no-console": "warn" } }',
        "src/feature/index.ts": "export {};\n",
        "src/feature/checked/one.ts": "export {};\n",
      },
    );

    expect(await lint("src/feature/checked/one.ts")).toEqual({
      console: warn,
      alert: error,
    });
  });

  test("a namespace spanning directories reaches each, one directory's own rules winning there", async () => {
    const lint = await createLinter(
      'src: { dirs: ["src", "src/lib"], structure: { rules: { "no-console": "warn" } } }',
      {
        "src/.namespace.json": '{ "rules": { "no-alert": "error" } }',
        "src/feature/index.ts": "export {};\n",
        "src/lib/.namespace.json": '{ "rules": { "no-console": "error" } }',
        "src/lib/helper/index.ts": "export {};\n",
      },
    );

    expect(await lint("src/feature/index.ts")).toEqual({
      console: warn,
      alert: error,
    });

    expect((await lint("src/lib/helper/index.ts")).console).toBe(error);
    expect((await lint("src/lib/helper/index.ts")).alert).not.toBe(error);
  });

  test("another environment nested in a namespace or domain keeps out of its rules", async () => {
    const lint = await createLinter(
      'src: { structure: { rules: { "no-alert": "error" } } }, tests: { dirs: ["src/feature/tests"] }',
      {
        "src/feature/.domain.json": '{ "rules": { "no-console": "error" } }',
        "src/feature/index.ts": "export {};\n",
        "src/feature/tests/one.ts": "export {};\n",
      },
    );

    expect(await lint("src/feature/index.ts")).toEqual({
      console: error,
      alert: error,
    });

    expect(await lint("src/feature/tests/one.ts")).toEqual({
      console: off,
      alert: off,
    });
  });

  test("an environment without a structure reaches every file of its directories but those of others nested in it", async () => {
    const lint = await createLinter(
      'data: { dirs: ["data", "assets"] }, tests: { dirs: ["data/tests"] }',
      {
        "src/index.ts": "export {};\n",
        "data/.namespace.json": '{ "rules": { "no-console": "error", "no-alert": "warn" } }',
        "data/one.js": "export {};\n",
        "data/nested/two.js": "export {};\n",
        "data/tests/three.ts": "export {};\n",
        "assets/four.js": "export {};\n",
      },
    );

    const applied = { console: error, alert: warn };

    expect(await lint("data/one.js")).toEqual(applied);
    expect(await lint("data/nested/two.js")).toEqual(applied);
    expect(await lint("assets/four.js")).toEqual(applied);

    expect(await lint("data/tests/three.ts")).toEqual({
      console: off,
      alert: off,
    });

    expect(await lint("src/index.ts")).toEqual({
      console: off,
      alert: off,
    });
  });

  test("the lint config's own rules win over a domain's or namespace's, whose other rules still apply", async () => {
    const {
      project,
    } = await createProjectLinter('export default { preset: "library" };\n', {
      "src/feature/.domain.json": '{ "rules": { "no-console": "error", "no-alert": "error" } }',
      "src/feature/index.ts": "export {};\n",
      "data/.namespace.json": '{ "rules": { "no-console": "error", "no-alert": "error" } }',
      "data/one.js": "export {};\n",
    });

    const eslint = new ESLint({
      cwd: project.root,
      overrideConfigFile: true,
      overrideConfig: await defineEslintConfig.at(project.root)(
        {
          typeAware: false,
        },
        {
          rules: { "no-console": "off" },
        },
      ),
    });

    for (const file of ["src/feature/index.ts", "data/one.js"]) {
      const {
        rules,
      } = await eslint.calculateConfigForFile(project.resolve(file));

      expect(rules["no-console"][0]).toBe(off);
      expect(rules["no-alert"][0]).toBe(error);
    }
  });
});
