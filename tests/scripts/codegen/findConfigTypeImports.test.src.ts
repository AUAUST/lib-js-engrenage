import { expect, test } from "vitest";

import { findConfigTypeImports } from "#scripts/codegen/utils/findConfigTypeImports.ts";

test("imports packages before the project's own domains", () => {
  const sources = new Map([
    ["RoleInput", { domain: "batiment/roles", specifier: undefined }],
    ["ListOption", { domain: undefined, specifier: "@auaust/nexus/options" }],
  ]);

  const imports = findConfigTypeImports(
    "interface TestInput { roles?: RoleInput; dirs?: ListOption<string> }",
    "TestInput",
    "project/environments",
    sources,
  );

  expect(imports).toEqual([
    'import type { ListOption } from "@auaust/nexus/options";',
    "",
    'import type { RoleInput } from "#batiment/roles";',
  ]);
});
