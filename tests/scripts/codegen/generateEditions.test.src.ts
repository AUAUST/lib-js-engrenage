import { describe, expect, test } from "vitest";

import { editions } from "#project/baseline/editions/index.ts";
import { createProjectConfig } from "#project/config/operations/createProjectConfig.ts";
import { generateEditions } from "#scripts/codegen/operations/generateEditions.ts";
import { createTemporaryProject } from "#tests/utils/createTemporaryProject.ts";
import { getFixture } from "#tests/utils/getFixture.ts";
import { withSourceRuntime } from "#tests/utils/withSourceRuntime.ts";

describe("editions", () => {
  test("dates the libs of the committed editions", () => {
    expect(editions.es2015["es2015.core"]).toBe("2020-01-15");
    expect(editions.es2022["es2022.intl"]).toBe("2024-04-16");
    expect(editions.es2023["es2023.array"]).toBe("2023-07-04");
    expect(editions.es2023["es2023.collection"]).toBe("2025-12-09");
    expect(editions.es2024["es2024.sharedmemory"]).toBe("2025-11-11");
    expect(editions.es2025["es2025.collection"]).toBe("2024-06-11");
    expect(editions.es2024).toHaveProperty("es2024.object");
    expect(editions.es2024).not.toHaveProperty("es2023.array");
  });
});

describe("generateEditions", () => {
  test("fails naming a declaration that matches no compat key", async () => {
    const project = createTemporaryProject({
      "package.json": "{}",
    });

    const config = createProjectConfig({
      root: project.root,
      raw: withSourceRuntime({}),
      configFile: undefined,
    });

    await expect(
      generateEditions(config, {
        libraries: getFixture("typescript/editions/libs"),
      }),
    ).rejects.toThrow("lib.es2015.core.d.ts declares Array.unknownMember");
  });
});
