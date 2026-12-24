import { describe, expect, test } from "vitest";

import { entry } from "@auaust/engrenage/roles";

import { createProjectLinter } from "#tests/helpers/createProjectLinter.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";

const source = "console.log(1);\nalert(1);\n";

const off = 0;
const warn = 1;
const error = 2;

const checkedRole = '{ name: "checked", rules: { "no-console": "error", "no-alert": "error" } }';

async function createLinter(
  source_: string,
  files: Readonly<Record<string, string>>,
) {
  const { lint } = await createProjectLinter(
    `export default { preset: "library", src: ${source_} };\n`,
    files,
  );

  return async (file: string) => {
    const messages = await lint(
      file,
      (ruleId) => ["no-console", "no-alert"].includes(ruleId),
      source,
    );

    function severityOf(rule: string) {
      return messages.find(({ ruleId }) => ruleId === rule)?.severity ?? off;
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
      `{ structure: {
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

    const lint = await createLinter(`{ roles: ${roles}, ${checkedRole}] }`, {
      "src/feature/.domain.json": '{ "rules": { "no-console": "warn" } }',
      "src/feature/index.ts": "export {};\n",
      "src/feature/checked/one.ts": "export {};\n",
    });

    expect(await lint("src/feature/checked/one.ts")).toEqual({
      console: warn,
      alert: error,
    });
  });

  test("a namespace spanning directories reaches each, one directory's own rules winning there", async () => {
    const lint = await createLinter(
      '{ dirs: ["src", "src/lib"], structure: { rules: { "no-console": "warn" } } }',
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
});
