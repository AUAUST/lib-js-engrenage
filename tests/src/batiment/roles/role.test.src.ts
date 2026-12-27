import { parse } from "valibot";
import { expect, test } from "vitest";

import { isFrozen } from "@auaust/toolkit/object";

import { role, rolesSchema } from "#batiment/roles";

test("role returns its definition frozen, accepted as a source role", () => {
  const definition = {
    name: "plugins",
    purpose: "p",
    exports: "named-match",
  } as const;

  const declared = role(definition);

  expect(isFrozen(declared)).toBe(true);
  expect(declared).toEqual(definition);
  expect(parse(rolesSchema.schema, [declared])).toEqual([definition]);
});
