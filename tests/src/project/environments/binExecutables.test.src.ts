import { describe, expect, test } from "vitest";

import { noRoles } from "#batiment/roles/constants";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { resolveBinExecutables } from "#project/environments";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

async function resolveIn(files: Record<string, string>) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({ type: "module" }),
    "engrenage.config.ts": "export default {};",
    "src/index.ts": "",
    ...files,
  });

  const loaded = await loadConfig(project.root);

  const roles = await loaded.resolve("environmentRoles");

  return resolveBinExecutables({
    bin: await loaded.resolve("bin"),
    roles: roles.bin ?? noRoles,
    filesystem: loaded.context.filesystem,
  });
}

describe("resolveBinExecutables", () => {
  test("maps a bin file and a subdirectory's executable to their commands, without other subdirectory modules", async () => {
    expect(
      await resolveIn({
        "bin/tool.ts": "",
        "bin/cli/executable.ts": "",
        "bin/cli/index.ts": "",
      }),
    ).toStrictEqual({
      cli: { file: "bin/cli/executable.ts", stem: "bin/cli" },
      tool: { file: "bin/tool.ts", stem: "bin/tool" },
    });
  });
});
