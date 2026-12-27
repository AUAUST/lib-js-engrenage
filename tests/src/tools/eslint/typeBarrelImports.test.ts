import { format } from "prettier";
import { describe, expect, test } from "vitest";

import { entry } from "@auaust/engrenage/roles";
import { join, map } from "@auaust/toolkit/array";
import { fromEntries } from "@auaust/toolkit/object";
import { endsWith } from "@auaust/toolkit/string";

import { createProjectLinter } from "#tests/helpers/createProjectLinter.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";

const names = ["Alpha", "Beta", "Gamma", "Delta"];

const typeModules = fromEntries(
  map(names, (name) => {
    return [
      `src/project/feature/types/${name}.ts`,
      `export type ${name} = "${name}";\n`,
    ];
  }),
);

const typesBarrel = join(
  map(names, (name) => {
    return `export type * from "#project/feature/types/${name}.ts";\n`;
  }),
  "",
);

async function createFixer() {
  const { fix } = await createProjectLinter(
    `export default { preset: "library", src: { roles: ${renderCodeRoles(entry())}, structure: { layers: ["project"] } } };\n`,
    {
      ...typeModules,
      "src/project/feature/types/index.ts": `${typesBarrel}export type * from "#project/feature/types/rules";\n`,
      "src/project/feature/types/rules/AuaustRules.ts": "export type AuaustRules = 1;\n",
      "src/project/feature/types/rules/index.ts": 'export type * from "#project/feature/types/rules/AuaustRules.ts";\n',
      "src/project/feature/index.ts": 'export const value = 1;\nexport type * from "#project/feature/types";\n',
      "src/project/other/index.ts": "export {};\n",
    },
  );

  return async function fixImports(
    file: string,
    source: string,
  ): Promise<string> {
    const fixed = await fix(
      file,
      (ruleId) => {
        return (
          ruleId === "batiment/import-type-barrels" ||
          endsWith(ruleId, "no-duplicates") ||
          endsWith(ruleId, "no-import-type-side-effects")
        );
      },
      source,
    );

    return format(fixed, { parser: "typescript" });
  };
}

const typeUse = `export type All = ${join(names, " | ")};\n`;

describe("type barrel imports", () => {
  test("merge imports of a type-only role's modules into one barrel import", async () => {
    const fixImports = await createFixer();

    const source = join(
      map(names, (name) => {
        return `import type { ${name} } from "#project/feature/types/${name}.ts";\n`;
      }),
      "",
    );

    expect(
      await fixImports(
        "src/project/feature/utils/describe.ts",
        `${source}\n${typeUse}`,
      ),
    ).toBe(
      `import type { ${join(names, ", ")} } from "#project/feature/types";\n\n${typeUse}`,
    );
  });

  test("merge a value and a type import of one domain index, the types inline", async () => {
    const fixImports = await createFixer();

    expect(
      await fixImports(
        "src/project/other/index.ts",
        'import { value } from "#project/feature";\nimport type { Alpha } from "#project/feature";\n\nexport const used: Alpha | number = value;\n',
      ),
    ).toBe(
      'import { value, type Alpha } from "#project/feature";\n\nexport const used: Alpha | number = value;\n',
    );
  });

  test("rewrite an import of a module in a role subdirectory to the role barrel", async () => {
    const fixImports = await createFixer();

    expect(
      await fixImports(
        "src/project/feature/utils/describe.ts",
        'import type { Alpha } from "#project/feature/types/Alpha.ts";\nimport type { AuaustRules } from "#project/feature/types/rules/AuaustRules.ts";\n\nexport type Rules = Alpha | AuaustRules;\n',
      ),
    ).toBe(
      'import type { Alpha, AuaustRules } from "#project/feature/types";\n\nexport type Rules = Alpha | AuaustRules;\n',
    );
  });

  test.each([
    [
      "a sibling inside the role directory",
      "src/project/feature/types/Pair.ts",
      'import type { Alpha } from "#project/feature/types/Alpha.ts";\n\nexport type Pair = [Alpha, Alpha];\n',
    ],
    [
      "a role module from inside a role subdirectory",
      "src/project/feature/types/rules/Paired.ts",
      'import type { Alpha } from "#project/feature/types/Alpha.ts";\n\nexport type Paired = [Alpha, Alpha];\n',
    ],
  ])("keep an import of %s", async (_case, file, source) => {
    const fixImports = await createFixer();

    expect(await fixImports(file, source)).toBe(source);
  });
});
