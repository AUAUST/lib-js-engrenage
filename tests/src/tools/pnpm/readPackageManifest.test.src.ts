import { expect, test } from "vitest";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { readPackageManifest } from "#tools/pnpm/operations/readPackageManifest.ts";

test("names the manifest it cannot read or parse", async () => {
  const project = createTemporaryProject({
    "broken/package.json": "{ broken",
  });

  await expect(readPackageManifest(project.resolve("missing"))).rejects.toThrow(
    project.resolve("missing/package.json"),
  );

  await expect(readPackageManifest(project.resolve("broken"))).rejects.toThrow(
    `Invalid JSON in ${project.resolve("broken/package.json")}`,
  );
});
