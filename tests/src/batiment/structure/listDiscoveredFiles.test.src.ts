import { expect, test } from "vitest";

import { listDiscoveredFiles } from "#batiment/structure";
import type { ResolvedRoleContract } from "#batiment/roles";

function contract(
  overrides: Partial<ResolvedRoleContract>,
): ResolvedRoleContract {
  return {
    file: undefined,
    companions: undefined,
    accepts: undefined,
    nesting: 0,
    roles: undefined,
    categories: undefined,
    exports: { values: undefined, types: undefined },
    index: false,
    public: false,
    subpath: false,
    reexport: undefined,
    collected: false,
    surface: "barrel",
    discovered: false,
    optIn: false,
    typeOnly: false,
    stateful: false,
    strict: false,
    unique: false,
    required: false,
    purpose: undefined,
    debt: undefined,
    effects: { evaluation: undefined, invocation: undefined },
    rules: undefined,
    docs: "standard",
    ...overrides,
  };
}

test("lists the files of each discovered role and skips undiscovered roles", () => {
  expect(
    listDiscoveredFiles({
      roles: {
        pages: {
          contract: contract({ discovered: true }),
          files: ["src/app/pages/**"],
          ignores: [],
        },
        testsetup: {
          contract: contract({ discovered: true, file: ["setup.ts"] }),
          files: ["tests/setup.ts"],
          ignores: [],
        },
        utils: {
          contract: contract({}),
          files: ["src/app/utils/**"],
          ignores: [],
        },
      },
    }),
  ).toEqual(["src/app/pages/**", "tests/setup.ts"]);
});
