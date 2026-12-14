import { expect, test } from "vitest";

import { listPrograms } from "#nexus/cli";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

test("lists only subdirectories holding a program, without loading it", async () => {
  const project = createTemporaryProject({
    "scripts/foo/program.ts": 'throw new Error("loaded");\n',
    "scripts/shared/index.ts": "",
  });

  expect(
    await listPrograms({
      directories: [project.resolve("scripts")],
      entry: "program.ts",
      executable: "executable.ts",
    }),
  ).toStrictEqual([
    {
      name: "foo",
      file: project.resolve("scripts/foo/program.ts"),
      kind: "entry",
    },
  ]);
});
