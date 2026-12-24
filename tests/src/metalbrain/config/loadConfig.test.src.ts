import { expect, test, vi } from "vitest";

import { defineConfig, loadConfig } from "#metalbrain/config";
import { createMetalbrainConfig } from "#metalbrain/config/factories/createMetalbrainConfig.ts";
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

  const config = await loadConfig(project.resolve("packages/site"), context);

  expect(config).toMatchObject({
    root: project.root,
    file: project.resolve(".config/metalbrain.ts"),
  });

  expect(await config?.loadAgents()).toMatchObject({
    preferred: ["claude"],
    compass: undefined,
    claudeSettings: undefined,
  });

  expect(await config?.loadGithub()).toMatchObject({
    repository: "acme/site",
    repositories: {},
    planning: false,
    labels: {
      Bug: { description: "Broken.", color: expect.any(String) },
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

test.each([
  ['{ compas: "Sells shoes." }', /metalbrain\.ts[\s\S]*compas/u],
  [
    "{ host: { formatt: (content) => content } }",
    /metalbrain\.ts[\s\S]*formatt/u,
  ],
  [
    '{ host: { format: "prettier" } }',
    /metalbrain\.ts[\s\S]*function[\s\S]*host\.format/u,
  ],
])("names the file and key of the invalid %s", async (input, message) => {
  const project = createTemporaryProject({
    ".config/metalbrain.ts": `export default ${input};\n`,
  });

  const config = await loadConfig(project.root, context);

  await expect(config?.validate()).rejects.toThrow(message);
});

test("warns of an option once, however often it is read", async () => {
  const warn = vi.fn();

  const config = createMetalbrainConfig(
    {
      root: "/project",
      file: "/project/.config/metalbrain.ts",
      input: {
        citations: { lasting: ["a.md", "a.md"] },
      },
    },
    {
      reporter: { warn },
    },
  );

  await config.validate();

  await config.loadAgents();

  await config.loadAgents();

  expect(warn).toHaveBeenCalledOnce();
});

test("computes only the options asked for, each once", async () => {
  const computeCompass = vi.fn(() => "Sells shoes.");
  const computeGithub = vi.fn();
  const format = vi.fn();

  const config = createMetalbrainConfig(
    {
      root: "/project",
      file: "/project/.config/metalbrain.ts",
      input: defineConfig({
        compass: computeCompass,
        github: computeGithub,
        host: { format },
      }),
    },
    context,
  );

  const host = await config.loadHost();

  await host.format?.("content", "a.md");

  expect(format).toHaveBeenCalledWith("content", "a.md");
  expect(computeCompass).not.toHaveBeenCalled();

  expect(await config.loadAgents()).toMatchObject({ compass: "Sells shoes." });

  await config.loadAgents();

  expect(computeCompass).toHaveBeenCalledOnce();
  expect(computeGithub).not.toHaveBeenCalled();
});
