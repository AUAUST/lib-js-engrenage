import { expect, test } from "vitest";

import { createCheckout } from "#tests/helpers/createCheckout.ts";
import { gitReader } from "#tools/github";

test("reads the current repository from package.json, then from the origin", async () => {
  const stated = createCheckout("origin/app", {
    "package.json": '{"repository":"github:manifest/app"}',
  });

  await expect(gitReader.readRepository(stated.root)).resolves.toBe(
    "manifest/app",
  );

  const silent = createCheckout("origin/app", { "package.json": "{}" });

  await expect(gitReader.readRepository(silent.root)).resolves.toBe(
    "origin/app",
  );
});
