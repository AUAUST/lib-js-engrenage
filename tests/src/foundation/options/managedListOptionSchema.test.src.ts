import { is, string } from "valibot";
import { expect, test } from "vitest";

import { managedListOptionSchema } from "#foundation/options/config/schemas/managedListOptionSchema.ts";

test("accepts booleans beside the values of a list option", () => {
  const schema = managedListOptionSchema(string());

  expect(is(schema, false)).toBe(true);
  expect(is(schema, { append: "a" })).toBe(true);
  expect(is(schema, { replace: [] })).toBe(false);
});
