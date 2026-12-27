import { describe, expect, test } from "vitest";

import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { generateApiDeclarations } from "#scripts/codegen/operations/generateApiDeclarations.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { getFixture } from "#tests/helpers/getFixture.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";

function createTestConfig() {
  const project = createTemporaryProject({ "package.json": "{}" });

  return createProjectConfig({
    root: project.root,
    raw: withSourceRuntime({}),
    configFile: undefined,
  });
}

describe("generateApiDeclarations", () => {
  test(
    "compiles every group with the real selections",
    async () => {
      await expect(
        generateApiDeclarations(createTestConfig()),
      ).resolves.toBeUndefined();
    },
    measuredTimeout({ secondsAlone: 2.1 }),
  );

  test("fails naming the group and the first month of the selection", async () => {
    await expect(
      generateApiDeclarations(createTestConfig(), ["temporal"], {
        libraryGroups: { temporal: "lib.temporal.d.ts" },
        libraries: getFixture("typescript/apis/libs"),
        selections: [{ from: "2022-08", lib: ["es2018.asynciterable"] }],
      }),
    ).rejects.toThrow(
      'The "temporal" API group does not compile with the ES libs selected from 2022-08 (es2018.asynciterable)',
    );
  });

  test("fails when a group conflicts with a selected ES lib", async () => {
    await expect(
      generateApiDeclarations(createTestConfig(), ["conflict"], {
        libraryGroups: { conflict: "lib.conflict.d.ts" },
        libraries: getFixture("typescript/apis/libs"),
        selections: [{ from: "2022-08", lib: ["es2022"] }],
      }),
    ).rejects.toThrow(
      "Subsequent property declarations must have the same type",
    );
  });
});
