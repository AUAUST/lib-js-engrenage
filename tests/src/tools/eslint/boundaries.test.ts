import { ESLint } from "eslint";
import { describe, expect, test } from "vitest";

import { createEslintConfig } from "@auaust/engrenage/eslint";
import { loadConfig } from "@auaust/engrenage/extensions";
import { createRolePreset, entry } from "@auaust/engrenage/roles";
import { filter, map } from "@auaust/toolkit/array";
import { assign } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { createBoundaryProject } from "#tests/helpers/createBoundaryProject.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";

const exported = "export const value = 1;\n";

function createNestedLayersProject() {
  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: {
        "#foundation/*": "./src/foundation/*",
        "#project/*": "./src/project/*",
        "#tools/*": "./src/tools/*",
      },
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { roles: ${renderCodeRoles(entry())}, structure: { layers: ["foundation", "project", "tools"], namespaces: { project: { layers: ["core", "*"] } } } } };\n`,
    "tsconfig.json": "{}",
    "src/foundation/base/index.ts": exported,
    "src/project/core/index.ts": exported,
    "src/project/extra/index.ts": exported,
    "src/tools/kit/index.ts": exported,
  });
}

function createConfigRoleProject(strict: boolean) {
  const config = createRolePreset({
    name: "config",
    strict,
    roles: [
      { name: "schemas", file: "*Schema.ts" },
      { name: "definers", file: "define*Config.ts" },
    ],
  });

  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { roles: ${renderCodeRoles(entry(), config())} } };\n`,
    "tsconfig.json": "{}",
    "src/feature/index.ts": exported,
    "src/feature/config/featureSchema.ts": exported,
    "src/feature/config/helper.ts": exported,
  });
}

function createDerivedDefinerProject() {
  const config = createRolePreset({
    name: "config",
    strict: true,
    roles: [{ name: "definers", file: "define<domain>Config.ts" }],
  });

  const roles = renderCodeRoles(entry(), config());

  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { roles: ${roles} } };\n`,
    "tsconfig.json": "{}",
    "src/tools/vite/index.ts": exported,
    "src/tools/vite/config/defineviteConfig.ts": exported,
  });
}

function createBarrelProject() {
  const conventions = createRolePreset({
    name: "conventions",
    exports: "default",
    index: true,
  });

  const assets = createRolePreset({
    name: "assets",
    accepts: "*.json",
  });

  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: {
        "#foundation/*": "./src/foundation/*",
        "#project/*": "./src/project/*",
      },
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { roles: ${renderCodeRoles(entry(), conventions(), assets())}, structure: { layers: ["foundation", "project"] } } };\n`,
    "tsconfig.json": "{}",
    "src/foundation/base/index.ts": exported,
    "src/project/feature/index.ts": exported,
    "src/project/feature/utils/index.ts": "export const index = 1;\n",
    "src/project/feature/conventions/first.ts": "export default 1;\n",
    "src/project/feature/assets/index.ts": exported,
    "src/project/other/index.ts": exported,
  });
}

function createCollectedProject() {
  const collected = createRolePreset({
    name: "collected",
    file: "collected.ts",
    exports: "default",
    public: true,
    collected: true,
  });

  const shared = createRolePreset({ name: "shared", public: true });

  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: { "#project/*": "./src/project/*" },
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { roles: ${renderCodeRoles(entry(), collected(), shared())}, structure: { layers: ["project"] } } };\n`,
    "tsconfig.json": "{}",
    "src/project/feature/index.ts": exported,
    "src/project/other/index.ts": exported,
    "src/project/other/inner/index.ts": exported,
    "src/project/other/inner/collected.ts": "export default 1;\n",
    "src/project/other/inner/shared/value.ts": exported,
  });
}

// @debt clones `createCollectedProject`'s project setup (jscpd); the boundary fixtures want a shared builder taking roles and files
function createCollectingEntryProject() {
  const guards = createRolePreset({
    name: "guards",
    public: true,
    collected: true,
  });

  const shared = createRolePreset({ name: "shared", public: true });

  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: { "#modules/*": "./src/modules/*" },
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { roles: ${renderCodeRoles(entry(), guards(), shared())}, structure: { namespaces: { modules: { children: "domains", domains: { guard: { collects: ["guards"] } } } } } } };\n`,
    "tsconfig.json": "{}",
    "src/modules/a/index.ts": exported,
    "src/modules/a/guards/isA.ts": exported,
    "src/modules/a/shared/value.ts": exported,
    "src/modules/b/index.ts": exported,
    "src/modules/b/guards/isB.ts": exported,
    "src/modules/guard/entry.ts": exported,
  });
}

function createSpanningProject() {
  const guards = createRolePreset({
    name: "guards",
    public: true,
    collected: true,
  });

  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: {
        "#core/*": "./src/core/*",
        "#guard/*": "./admin/guard/*",
        "#ui/*": "./admin/ui/*",
      },
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { dirs: ["src", "admin"], roles: ${renderCodeRoles(entry(), guards())}, structure: { domains: { guard: { collects: ["guards"] } } } } };\n`,
    "tsconfig.json": "{}",
    "src/core/index.ts": exported,
    "src/core/utils/own.ts": exported,
    "src/core/guards/isCore.ts": exported,
    "admin/guard/entry.ts": exported,
    "admin/ui/index.ts": exported,
    "admin/ui/utils/priv.ts": exported,
  });
}

function createRuntimesProject(relation: "peers" | "isolated") {
  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: {
        "#core/*": "./src/core/*",
        "#ui/*": "./admin/ui/*",
        "#cart/*": "./storefront/cart/*",
      },
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { dirs: ["src", "admin", "storefront"], roles: ${renderCodeRoles(entry())}, structure: { layers: ["src", "*"], relation: "${relation}", domains: { ui: { public: true } } } } };\n`,
    "tsconfig.json": "{}",
    "src/entry.ts": exported,
    "src/core/index.ts": exported,
    "src/core/utils/own.ts": exported,
    "admin/entry.ts": exported,
    "admin/ui/index.ts": exported,
    "admin/ui/entry.ts": exported,
    "storefront/cart/index.ts": exported,
  });
}

function createQualifiedProject() {
  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: {
        "#admin/ui/*": "./admin/ui/*",
        "#storefront/ui/*": "./storefront/ui/*",
      },
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { dirs: ["src", "admin", "storefront"], roles: ${renderCodeRoles(entry())}, structure: { layers: ["src", "*"] } } };\n`,
    "tsconfig.json": "{}",
    "src/entry.ts": exported,
    "admin/.namespace.json": '{ "qualified": true }',
    "admin/ui/index.ts": exported,
    "storefront/.namespace.json": '{ "qualified": true }',
    "storefront/ui/index.ts": exported,
    "storefront/ui/entry.ts": exported,
  });
}

function createConsumerProject() {
  const operations = createRolePreset({ name: "operations" });

  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: {
        "#workflows/*": "./src/workflows/*",
        "#tooling/*": "./tooling/*",
      },
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { roles: ${renderCodeRoles(entry(), operations())}, structure: { layers: ["workflows"] } } };\n`,
    "tsconfig.json": "{}",
    "src/workflows/cli/index.ts": exported,
    "src/workflows/cli/operations/runProgram.ts": exported,
    "bin/command.ts": exported,
    "tooling/helper.ts": exported,
    "tests/a.test.ts": "",
  });
}

async function createLinter(
  prefix = "batiment/import-",
  project = createBoundaryProject(),
) {
  const eslint = new ESLint({
    cwd: project.root,
    overrideConfigFile: true,
    overrideConfig: await createEslintConfig(await loadConfig(project.root), {
      typeAware: false,
    }),
  });

  async function report(filePath: string, source: string) {
    const [result] = await eslint.lintText(source, {
      filePath: project.resolve(filePath),
    });

    return filter(result?.messages ?? [], ({ ruleId }) => {
      return startsWith(ruleId, prefix) === true;
    });
  }

  async function lint(filePath: string, source: string) {
    return map(await report(filePath, source), ({ ruleId }) => ruleId);
  }

  return assign(lint, {
    messages: async (filePath: string, source: string) => {
      return map(await report(filePath, source), ({ message }) => message);
    },
  });
}

describe("structure boundaries", () => {
  test("enforces layers, surfaces and sub-domain reach", async () => {
    const lint = await createLinter();

    expect(
      await lint(
        "src/foundation/base/index.ts",
        'export { value } from "#project/feature";\n',
      ),
    ).toEqual(["batiment/import-layers"]);

    expect(
      await lint(
        "src/project/feature/index.ts",
        'export { value as a } from "#foundation/base";\nexport { value as b } from "#project/other";\nexport { value as c } from "#foundation/base/adapters/impl.ts";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/project/feature/index.ts",
        'export { value } from "#project/other/utils/priv.ts";\n',
      ),
    ).toEqual(["batiment/import-surfaces"]);

    expect(
      await lint(
        "src/project/feature/inner/utils/deep.ts",
        'export { value } from "#project/feature/utils/own.ts";\n',
      ),
    ).toEqual([]);
  });

  test("keeps an app's non-public roles private to their domain", async () => {
    const lint = await createLinter(
      "batiment/import-",
      createBoundaryProject({
        preset: "app",
        files: {
          "src/project/a/index.ts": exported,
          "src/project/a/operations/run.ts": exported,
          "src/project/a/errors/failure.ts": exported,
          "src/project/b/index.ts": exported,
          "src/project/feature/inner/errors/failure.ts": exported,
        },
      }),
    );

    const [message] = await lint.messages(
      "src/project/b/index.ts",
      'export { value } from "#project/a/operations/run.ts";\n',
    );

    expect(message).toContain("private to");

    expect(
      await lint(
        "src/project/b/index.ts",
        'export { value } from "#project/a/errors/failure.ts";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/project/b/index.ts",
        'export { value } from "#project/feature/inner/errors/failure.ts";\n',
      ),
    ).toEqual([]);
  });

  test("makes a role a domain lists in its publicRoles importable in that domain's subtree only", async () => {
    const lint = await createLinter(
      "batiment/import-",
      createBoundaryProject({
        files: {
          "src/project/other/.domain.json": '{ "publicRoles": ["utils"] }',
        },
      }),
    );

    expect(
      await lint(
        "src/project/feature/index.ts",
        'export { value } from "#project/other/utils/priv.ts";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/project/other/index.ts",
        'export { value } from "#project/feature/utils/own.ts";\n',
      ),
    ).toEqual(["batiment/import-surfaces"]);
  });

  test("reaches a collected role inside a sub-domain past its parent's surface", async () => {
    const lint = await createLinter(
      "batiment/import-",
      createCollectedProject(),
    );

    expect(
      await lint(
        "src/project/feature/index.ts",
        'export { default } from "#project/other/inner/collected";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/project/feature/index.ts",
        'export { value } from "#project/other/inner/shared/value.ts";\n',
      ),
    ).toEqual(["batiment/import-surfaces"]);
  });

  test("lets an entry re-export the roles its domain collects from every domain, and only those", async () => {
    const lint = await createLinter(
      "batiment/import-",
      createCollectingEntryProject(),
    );

    expect(
      await lint(
        "src/modules/guard/entry.ts",
        'export * from "#modules/a/guards/isA.ts";\nexport * from "#modules/b/guards/isB.ts";\n',
      ),
    ).toEqual([]);

    const [message] = await lint.messages(
      "src/modules/guard/entry.ts",
      'export * from "#modules/a/shared/value.ts";\n',
    );

    expect(message).toContain("is a package entry");
  });

  test("names the index.ts of the target domain in a surfaces message", async () => {
    const lint = await createLinter();

    const [message] = await lint.messages(
      "src/project/feature/index.ts",
      'export { value } from "#project/other/utils/priv.ts";\n',
    );

    expect(message).toContain("private to `project/other`");

    expect(message).toContain("Import it from `#project/other`");
  });

  test("names the layer order of an upward import", async () => {
    const lint = await createLinter();

    const [message] = await lint.messages(
      "src/foundation/base/index.ts",
      'export { value } from "#project/feature";\n',
    );

    expect(message).toContain("foundation < project");
    expect(message).toContain("Move the code down, or inject it");
  });

  test("sends a domain importing its own index to the role module", async () => {
    const lint = await createLinter();

    expect(
      await lint.messages(
        "src/project/feature/utils/own.ts",
        'export { value } from "#project/feature";\n',
      ),
    ).toEqual([
      "A module of `project/feature` imports `#project/feature`. Import the role module directly.",
    ]);

    expect(
      await lint.messages(
        "src/project/feature/utils/own.ts",
        'export { value } from "#project/feature/index.ts";\n',
      ),
    ).toContain(
      "A module of `project/feature` imports `#project/feature/index.ts`. Import the role module directly.",
    );
  });

  test("decides layers at the container both sides share", async () => {
    const lint = await createLinter(
      "batiment/import-",
      createNestedLayersProject(),
    );

    expect(
      await lint(
        "src/project/core/index.ts",
        'export { value } from "#foundation/base";\n',
      ),
    ).toEqual([]);

    const messages = await lint.messages(
      "src/project/core/index.ts",
      'export { value } from "#tools/kit";\n',
    );

    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain("foundation < project < tools");
  });

  test("checks imports between the directories of one namespace as within one directory", async () => {
    const lint = await createLinter(
      "batiment/import-",
      createSpanningProject(),
    );

    expect(
      await lint(
        "src/core/index.ts",
        'export { value } from "#ui/utils/priv.ts";\n',
      ),
    ).toEqual(["batiment/import-surfaces"]);

    expect(
      await lint(
        "admin/ui/index.ts",
        'export { value } from "#core/utils/own.ts";\n',
      ),
    ).toEqual(["batiment/import-surfaces"]);

    expect(
      await lint("src/core/index.ts", 'export { value } from "#ui";\n'),
    ).toEqual([]);

    expect(
      await lint(
        "admin/guard/entry.ts",
        'export * from "#core/guards/isCore.ts";\n',
      ),
    ).toEqual([]);

    const [message] = await lint.messages(
      "admin/guard/entry.ts",
      'export * from "#core/utils/own.ts";\n',
    );

    expect(message).toContain("is a package entry");
  });

  test("orders the directories of one namespace by its root layers", async () => {
    const lint = await createLinter(
      "batiment/import-",
      createRuntimesProject("peers"),
    );

    const messages = await lint.messages(
      "src/core/index.ts",
      'export { value } from "#ui";\n',
    );

    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain("src < *");

    expect(
      await lint("admin/ui/index.ts", 'export { value } from "#core";\n'),
    ).toEqual([]);

    expect(
      await lint(
        "admin/ui/index.ts",
        'export { value } from "#core/utils/own.ts";\n',
      ),
    ).toEqual(["batiment/import-surfaces"]);

    expect(
      await lint("admin/ui/index.ts", 'export { value } from "#cart";\n'),
    ).toEqual([]);

    expect(
      await lint("src/entry.ts", 'export { value } from "#ui";\n'),
    ).toEqual(["batiment/import-layers"]);

    expect(
      await lint("admin/entry.ts", 'export { value } from "#core";\n'),
    ).toEqual([]);
  });

  test("keeps the peer directories of an isolated namespace apart, root entries included", async () => {
    const lint = await createLinter(
      "batiment/import-",
      createRuntimesProject("isolated"),
    );

    const [message] = await lint.messages(
      "admin/ui/index.ts",
      'export { value } from "#cart";\n',
    );

    expect(message).toContain("peers of the isolated `src`");

    expect(
      await lint("admin/entry.ts", 'export { value } from "#cart";\n'),
    ).toEqual(["batiment/import-layers"]);

    expect(
      await lint("admin/ui/index.ts", 'export { value } from "#core";\n'),
    ).toEqual([]);
  });

  test("tells apart same-named domains of qualified directories, one importing the other's entry as a public entry", async () => {
    const lint = await createLinter(
      "batiment/import-",
      createQualifiedProject(),
    );

    expect(
      await lint(
        "admin/ui/index.ts",
        'export { value } from "#storefront/ui/entry.ts";\n',
      ),
    ).toEqual([]);
  });

  test("lets a peer import the constants of a domain", async () => {
    const lint = await createLinter();

    expect(
      await lint(
        "src/project/feature/index.ts",
        'export { value } from "#project/other/constants";\n',
      ),
    ).toEqual([]);
  });

  test("lets a module import another domain's entry as a public entry", async () => {
    const lint = await createLinter();

    expect(
      await lint(
        "src/project/feature/index.ts",
        'export { value } from "#project/other/entry.ts";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/foundation/base/index.ts",
        'export { value } from "#project/other/entry.ts";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/foundation/base/index.ts",
        'import type * as other from "#project/other/entry.ts";\n\nexport type Other = typeof other;\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/project/other/entry.ts",
        'export { value } from "#project/other";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/entry.ts",
        'export { value as a } from "#project/other/entry.ts";\nexport { value as b } from "#project/feature";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/project/feature/index.ts",
        'export { value } from "#entry";\n',
      ),
    ).not.toEqual([]);
  });

  test("gives utils the reach of their domain, at runtime and type-only", async () => {
    const lint = await createLinter();

    expect(
      await lint(
        "src/project/feature/utils/own.ts",
        'export type { value } from "#project/other";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/project/feature/utils/own.ts",
        'export { value } from "#project/other";\n',
      ),
    ).toEqual([]);
  });

  test("keeps public tests on the package name and source tests on internals", async () => {
    const lint = await createLinter();

    expect(
      await lint(
        "tests/a.test.ts",
        'import { value } from "#foundation/base";\nexport { value };\n',
      ),
    ).toEqual(["batiment/import-tests"]);

    expect(
      await lint(
        "tests/a.test.src.ts",
        'import { value } from "library";\nexport { value };\n',
      ),
    ).toEqual(["batiment/import-tests"]);

    expect(
      await lint(
        "tests/a.test.src.ts",
        'import { value } from "#foundation/base";\nexport { value };\n',
      ),
    ).toEqual([]);
  });

  test("grants test variants from the namespace kind declaring them, whatever its name", async () => {
    const project = createBoundaryProject();

    project.write(
      "engrenage.config.ts",
      `export default {
  preset: "library",
  tests: { kind: "spec" },
  src: { roles: ${renderCodeRoles(entry())}, structure: { layers: ["foundation", "project"] } },
  extensions: [
    {
      name: "fixture/spec",
      contributes: {
        namespaceKinds: [
          {
            name: "spec",
            level: "enforced",
            structure: "roles",
            code: "private",
            imports: { src: "whole" },
            variants: [
              { name: "plain", marker: "", against: ["source", "dist"], through: "public-entries" },
              { name: "src", marker: ".src", against: ["source"], through: "internal-aliases" },
              { name: "dist", marker: ".dist", against: ["dist"], through: "public-entries" },
            ],
          },
        ],
      },
    },
  ],
};
`,
    );

    const lint = await createLinter("batiment/import-tests", project);

    expect(
      await lint(
        "tests/a.test.dist.ts",
        'import { value } from "#foundation/base";\nexport { value };\n',
      ),
    ).toEqual(["batiment/import-tests"]);
  });

  test("lets bin reach src only through domain surfaces, tests through their variant", async () => {
    const lint = await createLinter(
      "batiment/import-",
      createConsumerProject(),
    );

    const internal = 'export { value } from "#workflows/cli/operations/runProgram.ts";\n';

    expect(await lint("bin/command.ts", internal)).toEqual([
      "batiment/import-surfaces",
    ]);

    const [message] = await lint.messages("bin/command.ts", internal);

    expect(message).toContain("Import it from `#workflows/cli`");

    expect(
      await lint("bin/command.ts", 'export { value } from "#workflows/cli";\n'),
    ).toEqual([]);

    expect(await lint("tests/a.test.src.ts", internal)).toEqual([]);

    const tests = await createLinter(
      "batiment/import-tests",
      createConsumerProject(),
    );

    const tooling = 'export { value } from "#tooling/helper.ts";\n';

    for (const file of ["tests/a.test.ts", "tests/a.test.dist.ts"]) {
      const [message] = await tests.messages(file, tooling);

      expect(message).toContain("a source-only test");
    }

    expect(await tests("tests/a.test.src.ts", tooling)).toEqual([]);
  });

  test("lets a program's executable import its program, and the program a shared domain", async () => {
    const lint = await createLinter(
      "batiment/import-",
      createTemporaryProject({
        "package.json": JSON.stringify({
          name: "app",
          type: "module",
          imports: { "#scripts/*": "./scripts/*" },
        }),
        "engrenage.config.ts": "export default {};\n",
        "tsconfig.json": "{}",
        "scripts/seeds/index.ts": exported,
        "scripts/app/program.ts": "export default 1;\n",
      }),
    );

    expect(
      await lint(
        "scripts/app/executable.ts",
        'const { default: program } = await import("#scripts/app/program");\n\nprocess.stdout.write(String(program));\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "scripts/app/program.ts",
        'import { value } from "#scripts/seeds";\n\nexport default value;\n',
      ),
    ).toEqual([]);
  });

  test("keeps code from importing the static environment", async () => {
    const lint = await createLinter(
      "batiment/import-",
      createTemporaryProject({
        "package.json": '{ "name": "app", "type": "module" }',
        "engrenage.config.ts": 'export default { traits: { disable: ["published"] }, src: { structure: { layers: ["feature"] } } };\n',
        "tsconfig.json": "{}",
        "src/feature/index.ts": exported,
        "public/robots.txt": "",
      }),
    );

    expect(
      await lint(
        "src/feature/index.ts",
        'import robots from "../../public/robots.txt";\n\nexport { robots };\n',
      ),
    ).toEqual(["batiment/import-environments"]);
  });

  test("keeps a namespace granted some directories of another from importing the rest", async () => {
    const lint = await createLinter(
      "batiment/import-environments",
      createTemporaryProject({
        "package.json": JSON.stringify({
          name: "app",
          type: "module",
          imports: {
            "#core/*": "./src/core/*",
            "#ui/*": "./admin/ui/*",
          },
        }),
        "engrenage.config.ts": 'export default { src: { dirs: ["src", "admin"], structure: { layers: ["src", "*"] } } };\n',
        "tsconfig.json": "{}",
        "src/core/index.ts": exported,
        "admin/ui/index.ts": exported,
        "scripts/run.ts": exported,
        "scripts/.namespace.json": JSON.stringify({
          imports: {
            src: { relation: "surface", dirs: ["src"] },
          },
        }),
      }),
    );

    expect(
      await lint("scripts/run.ts", 'export { value } from "#core";\n'),
    ).toEqual([]);

    expect(
      await lint.messages("scripts/run.ts", 'export { value } from "#ui";\n'),
    ).toEqual([
      "`scripts/run.ts` imports `admin/ui/index.ts`; `scripts` imports only `src` of `src`.",
    ]);
  });

  test("keeps bin from importing the data environment", async () => {
    const lint = await createLinter(
      "batiment/import-environments",
      createTemporaryProject({
        "package.json": '{ "name": "app", "type": "module" }',
        "engrenage.config.ts": 'export default { src: { structure: { layers: ["feature"] } } };\n',
        "tsconfig.json": "{}",
        "src/feature/index.ts": exported,
        "bin/command.ts": exported,
        "data/value.json": "{}",
      }),
    );

    expect(
      await lint(
        "bin/command.ts",
        'import value from "../data/value.json";\n\nexport { value };\n',
      ),
    ).toEqual(["batiment/import-environments"]);
  });

  test("names the alias of a relative specifier and reports unknown paths", async () => {
    const lint = await createLinter("batiment/import-specifiers");

    expect(
      await lint.messages(
        "src/project/feature/utils/x.ts",
        'export { value } from "./own";\n',
      ),
    ).toEqual(["Import `#project/feature/utils/own.ts` instead of `./own`."]);

    const [unknown] = await lint.messages(
      "src/project/feature/utils/x.ts",
      'export { value } from "#project/missing/index.ts";\n',
    );

    expect(unknown).toContain("reload the editor window");

    expect(
      await lint(
        "src/project/feature/utils/x.ts",
        'export { default } from "#package.json";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "engrenage.config.ts",
        'export { value } from "@auaust/engrenage";\n',
      ),
    ).toEqual([]);
  });

  test("names the unclassified directory holding an unknown path", async () => {
    const lint = await createLinter(
      "batiment/import-specifiers",
      createTemporaryProject({
        "package.json": '{ "name": "app", "type": "module" }',
        "engrenage.config.ts": 'export default { traits: { disable: ["published"] }, src: { structure: { layers: ["feature"] } } };\n',
        "tsconfig.json": "{}",
        "src/feature/index.ts": exported,
        "tests/ghost/deep/a.test.ts": "",
      }),
    );

    const [message] = await lint.messages(
      "tests/ghost/deep/a.test.ts",
      'export { value } from "../../../src/feature/index";\n',
    );

    expect(message).toContain("`tests/ghost`");
    expect(message).not.toContain("reload");
  });

  test("enforces role contracts", async () => {
    const lint = await createLinter("batiment/role-");

    expect(
      await lint(
        "src/project/feature/utils/index.ts",
        "export const value = 1;\n",
      ),
    ).toEqual(["batiment/role-exports"]);

    expect(
      await lint(
        "src/project/feature/utils/two.ts",
        "export const one = 1;\nexport const two = 2;\n",
      ),
    ).toEqual(["batiment/role-exports"]);

    expect(
      await lint(
        "src/project/feature/utils/isString.ts",
        'export interface IsStringOptions {\n  strict: boolean;\n}\n\nexport function isString(value: unknown): value is string {\n  return typeof value === "string";\n}\n',
      ),
    ).toEqual([]);

    expect(
      await lint.messages(
        "src/project/feature/utils/isString.ts",
        "export const isString = 1;\nexport const other = 2;\n",
      ),
    ).toEqual([
      "A module of utils exports only the value `isString`, named after the file, and no default export.",
    ]);
  });

  test("treats a file named like the index file as a module of a role without index", async () => {
    const barrel = "If this file is intended as a barrel, enable `index` on the role.";

    const lint = await createLinter("batiment/", createBarrelProject());

    const utils = "src/project/feature/utils/index.ts";

    expect(await lint(utils, "export const index = 1;\n")).toEqual([]);

    expect(
      await lint(utils, 'export { value as index } from "#foundation/base";\n'),
    ).toEqual([]);

    for (const source of [
      "export const other = 1;\n",
      "export const index = 1;\nexport const other = 2;\n",
      'export * from "#foundation/base";\n',
    ]) {
      const [message] = await lint.messages(utils, source);

      expect(message).toContain(barrel);
    }

    expect(
      await lint(
        "src/project/feature/conventions/index.ts",
        'export { default as first } from "#project/feature/conventions/first.ts";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/project/feature/conventions/index.ts",
        "export const value = 1;\n",
      ),
    ).toEqual(["batiment/index-declarations"]);

    expect(
      await lint(
        "src/project/other/index.ts",
        'export { index } from "#project/feature/utils/index.ts";\n',
      ),
    ).toEqual(["batiment/import-surfaces"]);

    expect(await lint("src/project/feature/assets/index.ts", exported)).toEqual(
      ["batiment/role-contracts"],
    );

    expect(await lint("src/project/feature/utils/entry.ts", exported)).toEqual([
      "batiment/role-exports",
    ]);

    expect(
      await lint(
        "src/project/feature/utils/entry.ts",
        "export const entry = 1;\n",
      ),
    ).toEqual([]);
  });

  test("keeps domain indexes and role barrels free of work at import, entries exempt", async () => {
    const lint = await createLinter(
      "batiment/index-declarations",
      createBarrelProject(),
    );

    const work = "export default createThing();\n";

    expect(await lint.messages("src/project/feature/index.ts", work)).toEqual([
      expect.stringContaining(
        "effectful-evaluation role the package exposes as a subpath",
      ),
    ]);

    expect(await lint("src/project/feature/entry.ts", work)).toEqual([]);

    expect(await lint("src/project/feature/entry.ts", exported)).toEqual([]);

    expect(
      await lint("src/project/feature/conventions/index.ts", exported),
    ).toEqual(["batiment/index-declarations"]);

    expect(
      await lint(
        "src/project/feature/conventions/index.ts",
        'export { default } from "#project/feature/conventions/first.ts";\n',
      ),
    ).toEqual([]);
  });

  test("accepts at a strict role's root only the files its nested roles name", async () => {
    const helper = "src/feature/config/helper.ts";
    const schema = "src/feature/config/featureSchema.ts";

    const strict = await createLinter(
      "batiment/role-contracts",
      createConfigRoleProject(true),
    );

    const [message] = await strict.messages(helper, exported);

    expect(message).toContain("*Schema.ts, define*Config.ts");
    expect(await strict(schema, exported)).toEqual([]);

    const loose = await createLinter(
      "batiment/role-contracts",
      createConfigRoleProject(false),
    );

    expect(await loose(helper, exported)).toEqual([]);
  });

  test("names in a strict message the root files a callback derives for the location", async () => {
    const strict = await createLinter(
      "batiment/role-contracts",
      createDerivedDefinerProject(),
    );

    const [message] = await strict.messages(
      "src/tools/vite/config/defineViteConfiguration.ts",
      exported,
    );

    expect(message).toContain("only defineviteConfig.ts;");

    expect(
      await strict("src/tools/vite/config/defineviteConfig.ts", exported),
    ).toEqual([]);
  });

  test("lets a global role reach domains' surfaces only with import type", async () => {
    const project = createBoundaryProject();

    project.write("src/types/Shape.ts", "export type Shape = 1;\n");

    const lint = await createLinter("batiment/import-", project);

    expect(
      await lint(
        "src/types/Shape.ts",
        'import type { value as a } from "#project/other";\nimport type { value as b } from "#project/other/constants";\nexport type Shape = [typeof a, typeof b];\n',
      ),
    ).toEqual([]);

    expect(
      await lint.messages(
        "src/types/Shape.ts",
        'import { value } from "#project/other";\nexport type Shape = typeof value;\n',
      ),
    ).toEqual([
      "`types/Shape.ts` belongs to a global role; global roles import domains only with `import type`.",
    ]);

    expect(
      await lint(
        "src/types/Shape.ts",
        'import type { value } from "#project/other/utils/priv.ts";\nexport type Shape = typeof value;\n',
      ),
    ).toEqual(["batiment/import-surfaces"]);
  });
});
