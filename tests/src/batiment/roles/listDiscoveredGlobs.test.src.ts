import { expect, test } from "vitest";

import { noRoles } from "#batiment/roles/constants.ts";
import {
  listDiscoveredGlobs,
  type ResolvedRoleContract,
} from "#batiment/roles/index.ts";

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

test("lists a discovered directory role as everything inside it", () => {
  expect(
    listDiscoveredGlobs({
      roles: { conventions: contract({ discovered: true }) },
      aliases: {},
      effects: noRoles.effects,
    }),
  ).toEqual(["**/conventions/**"]);
});

test("lists the files of a discovered file role and skips undiscovered roles", () => {
  expect(
    listDiscoveredGlobs({
      roles: {
        "setup.ts": contract({
          discovered: true,
          file: ["setup.ts"],
        }),
        "utils": contract({}),
      },
      aliases: {},
      effects: noRoles.effects,
    }),
  ).toEqual(["**/setup.ts"]);
});
