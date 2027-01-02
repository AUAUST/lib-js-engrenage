import { describe, expect, test } from "vitest";

import { createRolePreset, entry } from "@auaust/engrenage/roles";

import { createBoundaryLinter } from "#tests/helpers/createBoundaryLinter.ts";
import { createBoundaryProject } from "#tests/helpers/createBoundaryProject.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";

const exported = "export const value = 1;\n";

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

describe("environment boundaries", () => {
  test("keeps public tests on the package name and source tests on internals", async () => {
    const lint = await createBoundaryLinter();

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

    const lint = await createBoundaryLinter("batiment/import-tests", project);

    expect(
      await lint(
        "tests/a.test.dist.ts",
        'import { value } from "#foundation/base";\nexport { value };\n',
      ),
    ).toEqual(["batiment/import-tests"]);
  });

  test("lets bin reach src only through domain surfaces, tests through their variant", async () => {
    const lint = await createBoundaryLinter(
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

    const tests = await createBoundaryLinter(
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
    const lint = await createBoundaryLinter(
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
    const lint = await createBoundaryLinter(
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
    const lint = await createBoundaryLinter(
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
    const lint = await createBoundaryLinter(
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
});
