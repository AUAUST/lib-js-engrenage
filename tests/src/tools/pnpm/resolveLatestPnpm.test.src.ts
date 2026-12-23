import { expect, test } from "vitest";

import { fakeExecutables } from "@auaust/extendo/testing";

import { resolveLatestPnpm } from "#tools/pnpm/operations/resolveLatestPnpm.ts";

test("shows what a failing pnpm view printed", async () => {
  await expect(
    fakeExecutables(
      () => {
        return { exitCode: 1, stderr: "ERR_PNPM_FETCH_401\n" };
      },
      () => resolveLatestPnpm("/project", "^12.0.0"),
    ),
  ).rejects.toThrow("ERR_PNPM_FETCH_401");
});
