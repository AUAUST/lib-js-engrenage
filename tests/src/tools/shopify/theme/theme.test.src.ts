import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";

import { ESLint } from "eslint";
import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { getExecutable } from "#tests/helpers/getExecutable.ts";
import { linkPrettier } from "#tests/helpers/linkPrettier.ts";
import { linkSourcePackage } from "#tests/helpers/linkSourcePackage.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { createEslintConfig } from "#tools/eslint/operations/createEslintConfig.ts";

const run = promisify(execFile);

const unformattedScript = "export const a=1\n";

const unformattedStyle = "body{color:red}\n";

interface ThemeOptions {
  readonly layout?: boolean;
}

function createTheme({ layout = true }: ThemeOptions = {}) {
  const project = createTemporaryProject({
    "engrenage.config.ts": 'export default { preset: "shopify-theme" };\n',
    "package.json": JSON.stringify({
      name: "theme",
      type: "module",
      prettier: "@auaust/engrenage/prettier/config",
      devDependencies: {
        "prettier": "*",
        "@shopify/prettier-plugin-liquid": "*",
      },
    }),
    ".gitignore": "# @ignore project\n# @end\n",
    ...(layout ? { "layout/theme.liquid": "{{ content_for_layout }}\n" } : {}),
    "sections/a.liquid": "<div>{{ a }}</div>\n",
    "snippets/a.liquid": "{%if a%}<p>{{a|upcase}}</p>{%endif%}\n",
    "src/main.ts": "export {};\n",
    "assets/d-x.js": unformattedScript,
    "assets/base.css": unformattedStyle,
    "assets/theme.js": unformattedScript,
  });

  linkPrettier(project.resolve("node_modules/prettier"));

  linkSourcePackage(project.resolve("node_modules/@auaust/engrenage"));

  mockCwd(project.root);

  return project;
}

function runEngrenage(project: ReturnType<typeof createTheme>, args: string[]) {
  return run(process.execPath, [getExecutable(), ...args], {
    cwd: project.root,
  });
}

function isGitIgnored(project: ReturnType<typeof createTheme>, path: string) {
  try {
    execFileSync("git", ["check-ignore", "--quiet", path], {
      cwd: project.root,
      stdio: "pipe",
    });

    return true;
  } catch {
    return false;
  }
}

describe(
  "shopify-theme",
  { timeout: measuredTimeout({ secondsAlone: 3.4 }) },
  () => {
    test("formats Liquid through the plugin", async () => {
      const project = createTheme();

      await runEngrenage(project, ["prettier", "snippets/a.liquid"]);

      expect(project.read("snippets/a.liquid")).toBe(
        "{% if a %}\n  <p>{{ a | upcase }}</p>\n{% endif %}\n",
      );
    });

    test("ignores Vite's output and keeps the other assets", async () => {
      const project = createTheme();

      const config = await loadConfig(project.root);

      await runSync(config, { names: ["blocks"] });

      await config.context.filesystem.flush();

      execFileSync("git", ["init", "--quiet"], {
        cwd: project.root,
        stdio: "pipe",
      });

      expect(isGitIgnored(project, "assets/d-x.js")).toBe(true);

      expect(isGitIgnored(project, "assets/.vite/manifest.json")).toBe(true);

      expect(isGitIgnored(project, "assets/base.css")).toBe(false);

      await runEngrenage(project, ["prettier", "assets"]);

      expect(project.read("assets/d-x.js")).toBe(unformattedScript);

      expect(project.read("assets/base.css")).not.toBe(unformattedStyle);

      const eslint = new ESLint({
        cwd: project.root,
        overrideConfigFile: true,
        overrideConfig: await createEslintConfig(config),
      });

      expect(await eslint.isPathIgnored("assets/d-x.js")).toBe(true);
      expect(await eslint.isPathIgnored("assets/theme.js")).toBe(false);
    });

    test("ignores no Vite output without a theme layout", async () => {
      const project = createTheme({ layout: false });

      const config = await loadConfig(project.root);

      await runSync(config, { names: ["blocks"] });

      await config.context.filesystem.flush();

      const ignores = project.read(".gitignore");

      expect(ignores).not.toContain("/assets/d-*");
      expect(ignores).not.toContain("/assets/.vite/**");
    });
  },
);
