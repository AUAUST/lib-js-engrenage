import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

import { describe, expect, test, vi } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { entrypoint, types } from "#project/roles";
import { runSync } from "#project/sync";
import { workflowTimeout } from "#tests/constants.ts";
import { buildLibraryCode } from "#tests/helpers/buildLibraryCode.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { syncAliases } from "#tools/typescript/setup/syncAliases.ts";

// @debt fixed budget for cold module loading and whole-project work under machine load (BL-c2ca61)
vi.setConfig({ testTimeout: workflowTimeout });

async function sync(config: string, files: Record<string, string> = {}) {
  const project = createTemporaryProject({
    "package.json": '{ "name": "project", "type": "module" }',
    "tsconfig.json": "{}",
    "engrenage.config.ts": `export default ${config};\n`,
    "src/index.ts": "",
    "src/utils/index.ts": "",
    "src/types/Thing.ts": "",
    "src/constants.ts": "",
    "tests/a.test.ts": "",
    ...files,
  });

  const resolved = await loadConfig(project.root);

  await syncAliases(resolved);

  return {
    read: async (file: string) => {
      const filesystem = resolved.context.filesystem;

      return JSON.parse((await filesystem.read(file)) ?? "");
    },
  };
}

const definers = {
  name: "config",
  roles: [{ name: "definers", file: "define<Domain>Config.ts" }],
};

const source = 'environments: { src: { execution: { globals: "node", syntax: 24 } } }';

const bundled = (define: Record<string, string>) => {
  return `{ environments: { src: { execution: { globals: "node", syntax: 24 }, bundled: true } }, src: { aliases: { define: ${JSON.stringify(define)} } } }`;
};

async function syncOnDisk(root: string) {
  loadConfig.refresh(root);

  const resolved = await loadConfig(root);

  await syncAliases(resolved);

  await resolved.context.filesystem.flush();
}

describe("aliases", () => {
  test("generates namespace and global file aliases without source root aliases", async () => {
    const { read } = await sync(
      `{ preset: "library", environments: { src: { execution: { globals: "node", syntax: 24 } } }, src: { roles: ${JSON.stringify([entrypoint()])} }, data: { exports: {} } }`,
      { "data/a.json": "{}", "src/entry.ts": "" },
    );

    expect((await read("package.json")).imports).toEqual({
      "#constants": "./src/constants.ts",
      "#package.json": "./package.json",
      "#tests/*": "./tests/*",
      "#types": "./src/types/index.ts",
      "#types/*": "./src/types/*",
      "#utils": "./src/utils/index.ts",
      "#utils/*": "./src/utils/*",
    });
  });

  test("keeps the source root alias when generated source aliases are disabled", async () => {
    const { read } = await sync(
      '{ preset: "library", environments: { src: { execution: { globals: "node", syntax: 24 } } }, src: { aliases: { generated: false } } }',
    );

    expect((await read("package.json")).imports).toMatchObject({
      "#src/*": "./src/*",
    });

    expect((await read("package.json")).imports).not.toHaveProperty(
      "#constants",
    );
  });

  test("gives a namespace holding domains its own alias only", async () => {
    const { read } = await sync(
      `{ preset: "library", environments: { src: { execution: { globals: "node", syntax: 24 } } }, src: { structure: { namespaces: { tools: {} } } } }`,
      {
        "src/tools/git/index.ts": "",
        "src/tools/git/constants.ts": "",
      },
    );

    const imports = (await read("package.json")).imports;

    expect(imports["#tools/*"]).toBe("./src/tools/*");
    expect(imports).not.toHaveProperty("#git");
    expect(imports).not.toHaveProperty("#git/*");
  });

  test("keys each domain index, each role barrel and each file a role names exactly, but no module named like an index", async () => {
    const { read } = await sync(
      `{ preset: "library", ${source}, src: { roles: ${JSON.stringify([types({ index: true }), definers])}, structure: { namespaces: { tools: {} } } } }`,
      {
        "src/tools/git/index.ts": "",
        "src/tools/git/config/defineGitConfig.ts": "",
        "src/tools/git/config/gitSection.ts": "",
        "src/tools/git/hooks/index.ts": "",
        "src/tools/git/hooks/constants.ts": "",
        "src/tools/git/types/Hook.ts": "",
        "src/tools/git/types/nested/Deep.ts": "",
        "src/tools/git/utils/index.ts": "",
      },
    );

    const imports = (await read("package.json")).imports;

    expect(imports).toMatchObject({
      "#tools/*": "./src/tools/*",
      "#tools/git": "./src/tools/git/index.ts",
      "#tools/git/config/defineGitConfig": "./src/tools/git/config/defineGitConfig.ts",
      "#tools/git/hooks": "./src/tools/git/hooks/index.ts",
      "#tools/git/hooks/constants": "./src/tools/git/hooks/constants.ts",
      "#tools/git/types": "./src/tools/git/types/index.ts",
      "#tools/git/types/nested": "./src/tools/git/types/nested/index.ts",
    });

    expect(imports).not.toHaveProperty("#tools/git/utils");
    expect(imports).not.toHaveProperty("#tools/git/config/gitSection");
  });

  test("fails on a file a role names colliding with a sub-domain's key", async () => {
    await expect(
      sync(
        `{ preset: "library", ${source}, src: { structure: { namespaces: { tools: {} } } } }`,
        {
          "src/tools/git/index.ts": "",
          "src/tools/git/constants.ts": "",
          "src/tools/git/constants/index.ts": "",
        },
      ),
    ).rejects.toThrow(/Alias #tools\/git\/constants is declared by/);
  });

  test("fails on a src entry colliding with a root alias", async () => {
    await expect(
      sync(`{ preset: "library", ${source} }`, {
        "src/tests/a.ts": "",
      }),
    ).rejects.toThrow(/#tests\/\*.*src entry src\/tests/);
  });

  test("maps a bundled app's src aliases to its module files, and passes only bundler aliases to the tsconfig paths", async () => {
    const { read } = await sync(
      `{ environments: { src: { languages: [{ name: "typescript", options: { tsx: "solid" } }], execution: { globals: "node", syntax: 24 }, bundled: true } }, src: { aliases: { define: { "$shopify/*": "./shopify/*.ts" } } } }`,
      { "data/a.json": "{}" },
    );

    expect((await read("tsconfig.json")).compilerOptions.paths).toEqual({
      "$shopify/*": ["./shopify/*.ts"],
    });

    expect((await read("package.json")).imports).toMatchObject({
      "#data/*": "./data/*",
      "#utils/*": "./src/utils/*",
      "#constants": "./src/constants.ts",
    });

    expect((await read("package.json")).imports).not.toHaveProperty(
      "$shopify/*",
    );
  });

  test("maps each exact alias of a namespace spanning several environments to the module file of its own environment", async () => {
    const { read } = await sync(
      `{ environments: { src: { dirs: ["src"], execution: { globals: "node", syntax: 24 }, bundled: true }, admin: { preset: "src", dirs: ["admin"], languages: [{ name: "typescript", options: { tsx: "preact" } }], execution: { globals: "browser", syntax: "2026-10" } } }, src: { dirs: ["src", "admin"] } }`,
      {
        "admin/ui/index.ts": "",
        "admin/ui/components/FileRouter.tsx": "",
        "admin/panel.ts": "",
        "admin/App.tsx": "",
        "src/App.tsx": "",
      },
    );

    expect((await read("package.json")).imports).toMatchObject({
      "#utils/*": "./src/utils/*",
      "#ui/*": "./admin/ui/*",
      "#ui": "./admin/ui/index.ts",
      "#panel": "./admin/panel.ts",
      "#App": "./admin/App.tsx",
    });
  });

  test("addresses everything a qualified directory holds under its name, other directories keeping bare names", async () => {
    const { read } = await sync(
      `{ src: { dirs: ["src", "admin", "storefront"], structure: { layers: ["src", "*"] } } }`,
      {
        "src/ui/index.ts": "",
        "admin/.namespace.json": '{ "qualified": true }',
        "admin/ui/index.ts": "",
        "storefront/.namespace.json": '{ "qualified": true }',
        "storefront/ui/index.ts": "",
        "storefront/styles/theme.css": "",
        "storefront/types/Cart.ts": "",
        "storefront/panel.ts": "",
      },
    );

    const { imports } = await read("package.json");

    expect(imports).toMatchObject({
      "#ui/*": "./src/ui/*",
      "#ui": "./src/ui/index.ts",
      "#admin/ui/*": "./admin/ui/*",
      "#admin/ui": "./admin/ui/index.ts",
      "#storefront/ui/*": "./storefront/ui/*",
      "#storefront/ui": "./storefront/ui/index.ts",
      "#storefront/styles/*": "./storefront/styles/*",
      "#storefront/types/*": "./storefront/types/*",
      "#storefront/panel": "./storefront/panel.ts",
    });

    expect(imports).not.toHaveProperty("#styles/*");
  });

  test("fails on a member shared by two unqualified directories with its structure diagnostic, never the raw alias collision", async () => {
    const synced = sync(
      `{ src: { dirs: ["src", "admin"], structure: { layers: ["src", "*"] } } }`,
      { "admin/ui/index.ts": "", "src/ui/index.ts": "" },
    );

    await expect(synced).rejects.toThrow(
      "src/ui and admin/ui hold the same path ui",
    );

    await expect(synced).rejects.not.toThrow("Alias #ui/* is declared by");
  });

  test("fails on a root file stem shared by two unqualified directories, naming both and pointing to `qualified`", async () => {
    const synced = sync(
      `{ src: { dirs: ["src", "admin"], structure: { layers: ["src", "*"] } } }`,
      { "admin/panel.ts": "", "src/panel.ts": "" },
    );

    await expect(synced).rejects.toThrow(
      /src\/panel\.ts and admin\/panel\.ts share the alias #panel.*`qualified`/,
    );
  });

  test("fails on a member addressed like a qualified directory with its structure diagnostic", async () => {
    const synced = sync(`{ src: { dirs: ["src", "storefront"] } }`, {
      "src/storefront/index.ts": "",
      "src/storefront/ui/index.ts": "",
      "storefront/.namespace.json": '{ "qualified": true }',
      "storefront/ui/index.ts": "",
    });

    await expect(synced).rejects.toThrow(
      "src/storefront is addressed as storefront",
    );
  });

  test("writes no tsconfig paths for a bundled app without bundler aliases", async () => {
    const { read } = await sync(bundled({ "#shop/*": "./shopify/*.ts" }));

    expect((await read("tsconfig.json")).compilerOptions).toBeUndefined();

    expect((await read("package.json")).imports["#shop/*"]).toBe(
      "./shopify/*.ts",
    );
  });

  test("fails on a bundler alias unless the source is bundled", async () => {
    await expect(
      sync(
        `{ environments: { src: { execution: { globals: "node", syntax: 24 } } }, src: { aliases: { define: { "$shopify/*": "./shopify/*.ts" } } } }`,
      ),
    ).rejects.toThrow(/bundler alias \$shopify\/\*/);
  });

  test("leaves package.json alone when aliases are off", async () => {
    const { read } = await sync(`{ ${source}, aliases: false }`);

    expect((await read("package.json")).imports).toBeUndefined();
  });

  test("keeps a hand-declared import and records only the generated keys", async () => {
    const project = createTemporaryProject({
      "package.json": JSON.stringify({
        name: "project",
        type: "module",
        imports: { "#config/*": "./config/*.ts" },
      }),
      "tsconfig.json": "{}",
      "engrenage.config.ts": `export default { preset: "library", ${source} };\n`,
      "src/constants.ts": "",
    });

    await syncOnDisk(project.root);

    const imports = JSON.parse(project.read("package.json")).imports;

    expect(imports).toMatchObject({
      "#config/*": "./config/*.ts",
      "#constants": "./src/constants.ts",
    });

    const record = JSON.parse(project.read(".config/engrenage/sync.json"));

    expect(record["package.json#imports"]).toContain("#constants");
    expect(record["package.json#imports"]).not.toContain("#config/*");
  });

  test("deletes the entries of an alias removed after a recorded sync", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "tsconfig.json": "{}",
      "engrenage.config.ts": `export default ${bundled({ "#shop/*": "./shopify/*.ts", "$shopify/*": "./shopify/*.ts" })};\n`,
      "src/constants.ts": "",
    });

    await syncOnDisk(project.root);

    project.write("engrenage.config.ts", `export default ${bundled({})};\n`);

    await syncOnDisk(project.root);

    const imports = JSON.parse(project.read("package.json")).imports;

    const paths = JSON.parse(project.read("tsconfig.json")).compilerOptions
      .paths;

    expect(imports).toHaveProperty("#constants");
    expect(imports).not.toHaveProperty("#shop/*");
    expect(paths).not.toHaveProperty("$shopify/*");
  });

  test("removes the src alias paths a previous sync generated, keeping the others", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "tsconfig.json": JSON.stringify({
        compilerOptions: {
          paths: {
            "#constants": ["./src/constants.ts"],
            "~/*": ["./src/*"],
          },
        },
      }),
      ".config/engrenage/sync.json": JSON.stringify({
        "tsconfig#paths": ["#constants"],
      }),
      "engrenage.config.ts": `export default ${bundled({})};\n`,
      "src/constants.ts": "",
    });

    await syncOnDisk(project.root);

    expect(
      JSON.parse(project.read("tsconfig.json")).compilerOptions.paths,
    ).toEqual({ "~/*": ["./src/*"] });
  });

  test("fails on a hand-declared import the aliases generate with another target", async () => {
    await expect(
      sync(`{ preset: "library", ${source} }`, {
        "package.json": JSON.stringify({
          name: "project",
          type: "module",
          imports: { "#config/*": "./config/*.ts" },
        }),
        "src/config/a.ts": "",
      }),
    ).rejects.toThrow(/#config\/\*/);
  });

  test("rewrites a recorded import of the former bundled shape to its pattern target", async () => {
    const project = createTemporaryProject({
      "package.json": JSON.stringify({
        name: "project",
        type: "module",
        imports: {
          "#config/*": {
            types: ["./src/config/*.ts"],
            engrenage: "./src/config/*.ts",
            default: "./src/config/*",
          },
        },
      }),
      ".config/engrenage/sync.json": JSON.stringify({
        "package.json#imports": ["#config/*"],
      }),
      "tsconfig.json": "{}",
      "engrenage.config.ts": `export default ${bundled({})};\n`,
      "src/config/a.ts": "",
    });

    await syncOnDisk(project.root);

    expect(JSON.parse(project.read("package.json")).imports["#config/*"]).toBe(
      "./src/config/*",
    );
  });

  test("resolves a domain index through its exact key, in source and in the built output", async () => {
    expect(import.meta.resolve("#tools/typescript")).toBe(
      new URL("../../../../src/tools/typescript/index.ts", import.meta.url)
        .href,
    );

    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "tsconfig.json": "{}",
      "engrenage.config.ts": `export default { preset: "library", ${source}, src: { structure: { namespaces: { tools: {} } } } };\n`,
      "src/tools/typescript/index.ts": 'export const typed = "typed";\n',
      "src/main.ts": 'export { typed } from "#tools/typescript";\n',
    });

    await syncOnDisk(project.root);

    expect(await buildLibraryCode(project.root, "src/main.ts")).toContain(
      '"typed"',
    );

    expect(
      execFileSync(
        process.execPath,
        [
          "--input-type=module",
          "--eval",
          'process.stdout.write(import.meta.resolve("#tools/typescript"));',
        ],
        { cwd: project.root, encoding: "utf-8" },
      ),
    ).toBe(
      pathToFileURL(project.resolve("src/tools/typescript/index.ts")).href,
    );
  });

  test("resolves a bundled app's .tsx module, type-checked, built through Vite and resolved by Node without a condition", async () => {
    const project = createTemporaryProject({
      "engrenage.config.ts": `export default {
        environments: { src: { languages: [{ name: "typescript", options: { tsx: "solid" } }], execution: { syntax: "2026-10" }, bundled: true } },
        typescript: { tsconfig: { extends: false, compilerOptions: { module: "ESNext", moduleResolution: "Bundler", target: "ESNext", jsx: "preserve", strict: true, noEmit: true, skipLibCheck: true, lib: ["ESNext"], types: [] } } },
      };\n`,
      "package.json": '{ "name": "app", "type": "module" }',
      "tsconfig.json": "{}",
      "src/ui/components/FileRouter.tsx": 'export const route: string = "routed";\n',
      "src/ui/utils/two.ts": "export const two: number = 2;\n",
      "src/main.ts": "import { route } from '#ui/components/FileRouter.tsx';\nimport { two } from '#ui/utils/two.ts';\n\nexport const message: string = `${route} ${two}`;\n",
    });

    const resolved = await loadConfig(project.root);

    await runSync(resolved, { names: ["tsconfig", "aliases"] });

    await resolved.context.filesystem.flush();

    execFileSync(
      process.execPath,
      [
        fileURLToPath(import.meta.resolve("typescript/bin/tsc")),
        "-p",
        "src/tsconfig.json",
      ],
      { cwd: project.root, stdio: "pipe" },
    );

    const code = await buildLibraryCode(project.root, "src/main.ts");

    expect(code).toContain("routed");

    expect(
      execFileSync(
        process.execPath,
        [
          "--input-type=module",
          "--eval",
          'process.stdout.write(import.meta.resolve("#ui/components/FileRouter.tsx"));',
        ],
        { cwd: project.root, encoding: "utf-8" },
      ),
    ).toBe(
      pathToFileURL(project.resolve("src/ui/components/FileRouter.tsx")).href,
    );
  });
});

describe("scope aliases", () => {
  async function resolveScopes(files: Record<string, string>) {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "tsconfig.json": "{}",
      "engrenage.config.ts": `export default { ${source} };\n`,
      "src/index.ts": "",
      "tests/a.test.ts": "",
      "theme/.workspace.json": "{}",
      "theme/src/.namespace.json": "{}",
      "theme/src/a.ts": "",
      ...files,
    });

    const config = await loadConfig(project.root);

    return { config, scopes: await config.resolve("aliases.scopes") };
  }

  test("aliases a workspace's unwalked structured namespace by directory, relative to the workspace", async () => {
    const { scopes } = await resolveScopes({
      "theme/.workspace.json": JSON.stringify({
        scripts: { dirs: ["tasks"] },
      }),
      "theme/tasks/a.ts": "",
    });

    expect(scopes.theme?.global).toContainEqual({
      key: "#tasks/*",
      target: "./tasks/*",
      source: "scripts environment",
      path: "theme/tasks",
    });
  });

  test("aliases the children of a workspace's source structure relative to the workspace", async () => {
    const { scopes } = await resolveScopes({ "theme/src/ui/index.ts": "" });

    expect(scopes.theme?.src).toContainEqual(
      expect.objectContaining({
        key: "#ui",
        target: "./src/ui/index.ts",
        path: "theme/src/ui",
      }),
    );
  });

  test("fails on a workspace holding several namespaces of package entries", async () => {
    await expect(
      resolveScopes({
        "theme/.workspace.json": JSON.stringify({
          data: { dirs: ["lib"] },
        }),
        "theme/lib/.namespace.json": '{ "kind": "src" }',
        "theme/lib/a.ts": "",
      }),
    ).rejects.toThrow(
      /several namespaces of package entries, (src and data|data and src)/,
    );
  });

  test("syncs a workspace's table into its package.json imports", async () => {
    const { config } = await resolveScopes({
      "engrenage.config.ts": `export default { ${source}, workspaces: { globs: { theme: { name: "theme" } } } };\n`,
    });

    const rootPackage = await config.context.filesystem.read("package.json");

    await runSync(config, { names: ["workspaces"] });

    const { imports } = JSON.parse(
      (await config.context.filesystem.read("theme/package.json")) ?? "",
    );

    expect(imports).toMatchObject({
      "#package.json": "./package.json",
      "#a": "./src/a.ts",
    });

    expect(imports).not.toHaveProperty(["#self/*"]);

    expect(await config.context.filesystem.read("package.json")).toBe(
      rootPackage,
    );
  });

  test("lets a workspace's table repeat a key of the root's", async () => {
    const { scopes } = await resolveScopes({
      "theme/tests/.namespace.json": "{}",
      "theme/tests/a.test.ts": "",
    });

    for (const scope of [".", "theme"]) {
      expect(scopes[scope]?.global.map(({ key }) => key)).toEqual(
        expect.arrayContaining(["#package.json", "#tests/*"]),
      );
    }
  });
});
