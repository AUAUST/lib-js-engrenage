import { describe, expect, test } from "vitest";

import { program } from "@auaust/extendo";
import { defaultExtensions } from "@auaust/extendo/extensions";
import { checkProgram } from "@auaust/extendo/testing";
import { version } from "@auaust/extendo/version";

import { createBatiment } from "#bin/batiment";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

import engrenage from "#bin/engrenage";

function checkEngrenage() {
  return checkProgram(program({ root: engrenage }), {
    extensions: [...defaultExtensions, version("0.0.0")],
  });
}

describe("engrenage", () => {
  test("declares every command soundly, those of its extensions included", async () => {
    const project = createTemporaryProject({
      "package.json": JSON.stringify({ name: "project", type: "module" }),
      "engrenage.config.ts": `export default {
  environments: {
    python: { preset: "foreign", languages: ["python"], dirs: ["python"] },
  },
};
`,
      "python/main.py": "",
    });

    mockCwd(project.root);

    await expect(checkEngrenage()).resolves.toEqual({ unavailable: [] });
  });

  test("declares the scripts of its own repository soundly", async () => {
    await expect(checkEngrenage()).resolves.toBeDefined();
  });
});

test("batiment declares every command soundly", async () => {
  const batiment = createBatiment(() => {
    throw new Error("The check loaded the project");
  });

  await expect(checkProgram(program({ root: batiment }))).resolves.toEqual({
    unavailable: [],
  });
});
