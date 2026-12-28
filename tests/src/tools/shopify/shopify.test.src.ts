import { join } from "node:path";

import { ESLint } from "eslint";
import { getFileInfo } from "prettier";
import {
  flattenDiagnosticMessageText,
  getParsedCommandLineOfConfigFile,
  sys,
} from "typescript";
import { afterEach, describe, expect, test, vi } from "vitest";

import { filter, includes, map } from "@auaust/toolkit/array";
import { entries, fromEntries } from "@auaust/toolkit/object";

import { getDirectoryEnvironment } from "#batiment/environments";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";
import { createEslintConfig } from "#tools/eslint/operations/createEslintConfig.ts";
import { syncPackageScripts } from "#workflows/sync/setup/syncPackageScripts.ts";

import engrenage from "#bin/engrenage";

const hostIgnores = [
  "/shopify.app*.toml",
  "/shopify.web.toml",
  "/extensions/*/shopify.extension.toml",
  "/extensions/*/locales/**",
];

const placeholder = "{dir}";

interface AppOptions {
  readonly config?: string;
  readonly cli?: boolean;
  /**
   * The app config files the project holds.
   */
  readonly appConfigs?: readonly string[];
  /**
   * Whether the extension `a` depends on Vite, which builds it.
   */
  readonly vite?: boolean;
  /**
   * Files the Shopify CLI wrote into the extension `a`, by path inside it.
   */
  readonly written?: Readonly<Record<string, string>>;
}

function createApp({
  config = 'export default { preset: "shopify-app" };\n',
  cli = true,
  appConfigs = ["shopify.app.toml"],
  vite = false,
  written = {},
}: AppOptions = {}) {
  const project = createTemporaryProject({
    "engrenage.config.ts": config,
    "package.json": JSON.stringify({
      name: "app",
      type: "module",
      devDependencies: {
        prettier: "*",
        ...(cli ? { "@shopify/cli": "*" } : {}),
      },
    }),
    "tsconfig.json": "{}",
    ...fromEntries(map(appConfigs, (file) => [file, ""])),
    ".prettierignore": "# @ignore project\n# @end\n",
    "extensions/a/.workspace.json": "{}",
    "extensions/a/package.json": JSON.stringify(
      vite
        ? {
            devDependencies: { vite: "*" },
          }
        : {},
    ),
    "extensions/a/src/index.tsx": "",
    ...fromEntries(
      map(entries(written), ([file, content]) => {
        return [`extensions/a/${file}`, content];
      }),
    ),
    "extensions/b/.workspace.json": "{}",
    "extensions/b/package.json": JSON.stringify({}),
    "extensions/b/src/index.tsx": "",
  });

  mockCwd(project.root);

  return project;
}

async function syncPrettierignore(project: ReturnType<typeof createApp>) {
  const config = await loadConfig(project.root);

  await runSync(config, { names: ["blocks"] });

  await config.context.filesystem.flush();

  return project.read(".prettierignore");
}

async function syncBuildScript(options: AppOptions) {
  const project = createApp(options);

  const config = await loadConfig(project.root);

  await syncPackageScripts(config);

  await config.context.filesystem.flush();

  return JSON.parse(project.read("package.json")).scripts?.build;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("shopify-app", () => {
  test("syncs the extension workspaces", async () => {
    const project = createApp();

    await runDefinition(engrenage, "sync", "workspaces", "pnpm");

    expect(project.read("pnpm-workspace.yaml")).toContain(
      "packages:\n  - extensions/*\n",
    );

    expect(JSON.parse(project.read("extensions/a/package.json")).name).toBe(
      "a",
    );
  });

  test("places each extension's src with its own shopify-extensions instance", async () => {
    const project = createApp();

    const config = await loadConfig(project.root);

    const context = await config.resolve("structure.context");

    const { environments, diagnostics } = await context.discover();

    expect(diagnostics).not.toContainEqual(
      expect.objectContaining({ code: "environment-placement-conflict" }),
    );

    expect(
      getDirectoryEnvironment(environments.placements, "extensions/a/src"),
    ).toBe("shopify-extensions");

    expect(
      map(
        filter(environments.instances, ({ dirs }) => {
          return includes(dirs, "extensions/a/src");
        }),
        ({ environment, scope, active }) => {
          return {
            environment,
            scope,
            active,
          };
        },
      ),
    ).toEqual([
      {
        environment: "shopify-extensions",
        scope: "extensions/a",
        active: true,
      },
    ]);
  });

  test("writes each extension's tsconfig with Preact, Polaris and Shopify CLI types beside a config's options and appended types", async () => {
    const project = createApp({
      config: `export default {
  preset: "shopify-app",
  workspaces: { globs: {
    "extensions/*": {
      environments: {
        "shopify-extensions": {
          execution: { syntax: "2026-10" },
          tsconfig: {
            compilerOptions: { strict: true },
            types: { append: "vite/client" },
            include: { append: "../../src/env.d.ts" },
          },
        },
      },
    },
  } },
  typescript: { tsconfig: { extends: false } },
};
`,
    });

    const config = await loadConfig(project.root);

    await runSync(config, { names: ["tsconfig", "workspaces"] });

    await config.context.filesystem.flush();

    const tsconfig = JSON.parse(project.read("extensions/a/tsconfig.json"));

    expect(tsconfig.compilerOptions).toMatchObject({
      jsx: "react-jsx",
      jsxImportSource: "preact",
      strict: true,
    });

    expect(tsconfig.compilerOptions.types).toEqual([
      "@shopify/polaris-types",
      "vite/client",
    ]);

    expect(tsconfig.include).toEqual(
      expect.arrayContaining([
        "src/**/*.tsx",
        "shopify.d.ts",
        "../../src/env.d.ts",
      ]),
    );
  });

  test("gives Vite's types and an output directory only to the extensions Vite builds", async () => {
    const project = createApp({
      vite: true,
      config: `export default {
  preset: "shopify-app",
  workspaces: { globs: {
    "extensions/*": {
      environments: {
        "shopify-extensions": { execution: { syntax: "2026-10" } },
      },
    },
  } },
  typescript: { tsconfig: { extends: false } },
};
`,
    });

    const config = await loadConfig(project.root);

    await runSync(config, { names: ["tsconfig"] });

    await config.context.filesystem.flush();

    function readTypes(extension: string) {
      return JSON.parse(project.read(`extensions/${extension}/tsconfig.json`))
        .compilerOptions.types;
    }

    expect(readTypes("a")).toEqual(["vite/client", "@shopify/polaris-types"]);

    expect(readTypes("b")).toEqual(["@shopify/polaris-types"]);

    const built = await config.context.scope("extensions/a");

    const unbuilt = await config.context.scope("extensions/b");

    expect(await built.resolve("build.outDir")).toBe("dist");

    expect(await unbuilt.resolve("build.outDir")).toBeUndefined();
  });

  test("keeps the preset beside the paths a config sets", async () => {
    const project = createApp({
      config: `export default {
  preset: "shopify-app",
  workspaces: { globs: {
    "extensions/*": {
      name: "@scope/${placeholder}",
    },
  } },
};
`,
    });

    await runDefinition(engrenage, "sync", "workspaces", "pnpm");

    expect(JSON.parse(project.read("extensions/a/package.json")).name).toBe(
      "@scope/a",
    );
  });

  test("ignores the host files of an app", async () => {
    const ignores = await syncPrettierignore(createApp());

    for (const ignore of hostIgnores) {
      expect(ignores).toContain(`${ignore}\n`);
    }
  });

  test("ignores each extension's built manifest as generated", async () => {
    const ignores = await syncPrettierignore(createApp());

    for (const extension of ["a", "b"]) {
      expect(ignores).toContain(`/extensions/${extension}/manifest.json\n`);
    }
  });

  test("treats the types file the Shopify CLI writes beside the nearest tsconfig as generated and type-checked", async () => {
    const types = "export {};\n";

    const project = createApp({
      config: `export default {
  preset: "shopify-app",
  workspaces: { globs: {
    "extensions/*": {
      environments: {
        "shopify-extensions": { execution: { syntax: "2026-10" } },
      },
    },
  } },
  typescript: { tsconfig: { extends: false } },
};
`,
      written: {
        "shopify.d.ts": types,
        "src/shopify.d.ts": types,
      },
    });

    const config = await loadConfig(project.root);

    await runSync(config, { names: ["tsconfig", "blocks"] });

    await config.context.filesystem.flush();

    const written = [
      "extensions/a/shopify.d.ts",
      "extensions/a/src/shopify.d.ts",
    ];

    const eslint = new ESLint({
      cwd: project.root,
      overrideConfigFile: true,
      overrideConfig: await createEslintConfig(config),
    });

    const ignorePath = join(project.root, ".prettierignore");

    for (const file of written) {
      expect(await eslint.isPathIgnored(file)).toBe(true);

      expect(
        (await getFileInfo(join(project.root, file), { ignorePath })).ignored,
      ).toBe(true);
    }

    expect(await eslint.isPathIgnored("extensions/a/src/index.tsx")).toBe(
      false,
    );

    const parsed = getParsedCommandLineOfConfigFile(
      join(project.root, "extensions/a/tsconfig.json"),
      undefined,
      {
        ...sys,
        onUnRecoverableConfigFileDiagnostic({ messageText }) {
          throw new Error(flattenDiagnosticMessageText(messageText, "\n"));
        },
      },
    );

    expect(
      map(parsed?.fileNames, (file) => file.slice(project.root.length + 1)),
    ).toEqual(expect.arrayContaining(written));
  });

  test("ignores no host file without an app configuration", async () => {
    const ignores = await syncPrettierignore(createApp({ appConfigs: [] }));

    for (const ignore of hostIgnores) {
      expect(ignores).not.toContain(ignore);
    }
  });

  test("refuses the preset without the Shopify CLI", async () => {
    const project = createApp({ cli: false });

    const config = await loadConfig(project.root);

    await expect(config.resolve("preset")).rejects.toThrow(
      /tools\/shopify.*inactive.*install @shopify\/cli/,
    );
  });
});

describe("the build script", () => {
  test("builds the app with its only app config", async () => {
    expect(
      await syncBuildScript({ appConfigs: ["shopify.app.staging.toml"] }),
    ).toBe("shopify app build --config shopify.app.staging.toml");
  });

  const appConfigs = ["shopify.app.toml", "shopify.app.staging.toml"];

  test.each(["staging", "shopify.app.staging.toml"])(
    "builds the app with the app config named %s among several",
    async (appConfig) => {
      const config = `export default { shopify: { appConfig: "${appConfig}" } };\n`;

      expect(await syncBuildScript({ config, appConfigs })).toBe(
        "shopify app build --config shopify.app.staging.toml",
      );
    },
  );

  test.each(["{}", '{ shopify: { appConfig: "production" } }'])(
    "fails naming the option and the app configs found, configured as %s",
    async (config) => {
      await expect(
        syncBuildScript({ config: `export default ${config};\n`, appConfigs }),
      ).rejects.toThrow(
        /`shopify\.appConfig`.*shopify\.app\.staging\.toml, shopify\.app\.toml/u,
      );
    },
  );

  test("is absent without an app config", async () => {
    expect(await syncBuildScript({ appConfigs: [] })).toBeUndefined();
  });
});
