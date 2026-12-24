import { expect, test, vi } from "vitest";

import { loadConfig } from "#metalbrain/config";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

const context = {
  reporter: { warn: vi.fn() },
};

test("fills the options a config leaves unset, ignoring `package.json`", async () => {
  const project = createTemporaryProject({
    ".git/HEAD": "",
    ".config/metalbrain.ts": `export default {
  preferred: ["claude"],
  github: { repository: "https://github.com/acme/site", labels: { Bug: "Broken." } },
};
`,
    "packages/site/package.json": JSON.stringify({
      repository: "acme/other",
    }),
  });

  expect(
    await loadConfig(project.resolve("packages/site"), context),
  ).toMatchObject({
    root: project.root,
    file: project.resolve(".config/metalbrain.ts"),
    options: {
      preferred: ["claude"],
      compass: undefined,
      claudeSettings: undefined,
      github: {
        repository: "acme/site",
        repositories: {},
        planning: false,
        labels: {
          Bug: { description: "Broken.", color: expect.any(String) },
        },
      },
    },
  });
});

test("takes the nearest config, never one above the Git root", async () => {
  const project = createTemporaryProject({
    ".config/metalbrain.ts": "export default {};\n",
    "repository/.git/HEAD": "",
    "repository/source/.gitkeep": "",
    "repository/nested/.config/metalbrain.ts": "export default {};\n",
  });

  expect(
    await loadConfig(project.resolve("repository/source"), context),
  ).toBeUndefined();

  expect(
    await loadConfig(project.resolve("repository/nested"), context),
  ).toMatchObject({ root: project.resolve("repository/nested") });
});

test("searches the start directory alone outside a repository", async () => {
  const project = createTemporaryProject({
    ".config/metalbrain.ts": "export default {};\n",
    "source/.gitkeep": "",
  });

  expect(await loadConfig(project.resolve("source"), context)).toBeUndefined();
});

test("names the file stating an invalid option", async () => {
  const project = createTemporaryProject({
    ".config/metalbrain.ts": 'export default { compas: "Sells shoes." };\n',
  });

  await expect(loadConfig(project.root, context)).rejects.toThrow(
    /metalbrain\.ts[\s\S]*compas/u,
  );
});
