import { describe, expect, test } from "vitest";

import { syncChangesetConfig } from "@auaust/engrenage/changesets";
import { loadConfig } from "@auaust/engrenage/extensions";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

const installedPackages = {
  "node_modules/@changesets/cli/package.json": '{ "name": "@changesets/cli", "version": "3.0.0" }',
  "node_modules/@changesets/config/package.json": '{ "name": "@changesets/config", "version": "4.0.1" }',
};

const changesetsProject = {
  ...installedPackages,
  "engrenage.config.ts": "export default {};\n",
  "package.json": JSON.stringify({
    type: "module",
    devDependencies: {
      "@changesets/cli": "*",
    },
  }),
};

describe("syncChangesetConfig", () => {
  test("writes the schema of the installed config package and keeps every other option", async () => {
    const project = createTemporaryProject({
      ...changesetsProject,
      ".changeset/config.json": JSON.stringify({
        access: "restricted",
        ignore: ["@owner/private"],
      }),
    });

    const config = await loadConfig(project.root);

    await syncChangesetConfig(config);

    expect(await config.context.filesystem.flush()).toEqual([
      {
        file: ".changeset/config.json",
        status: "synced",
      },
    ]);

    expect(JSON.parse(project.read(".changeset/config.json"))).toEqual({
      access: "restricted",
      ignore: ["@owner/private"],
      $schema: "https://unpkg.com/@changesets/config@4.0.1/schema.json",
      changelog: "@auaust/engrenage/changesets/changelog",
    });
  });

  test("writes the access of a published project's visibility", async () => {
    const project = createTemporaryProject({
      ...changesetsProject,
      "engrenage.config.ts": 'export default { preset: "library", visibility: "private" };\n',
      ".changeset/config.json": JSON.stringify({
        access: "public",
        baseBranch: "main",
      }),
    });

    const config = await loadConfig(project.root);

    await syncChangesetConfig(config);

    await config.context.filesystem.flush();

    expect(JSON.parse(project.read(".changeset/config.json"))).toEqual({
      access: "restricted",
      baseBranch: "main",
      $schema: "https://unpkg.com/@changesets/config@4.0.1/schema.json",
      changelog: "@auaust/engrenage/changesets/changelog",
    });
  });

  test("replaces the GitHub changelog formatter and keeps one of the project's choice", async () => {
    const github = createTemporaryProject({
      ...changesetsProject,
      ".changeset/config.json": JSON.stringify({
        changelog: ["@changesets/changelog-github", { repo: "owner/repo" }],
      }),
    });

    const chosen = createTemporaryProject({
      ...changesetsProject,
      ".changeset/config.json": JSON.stringify({
        changelog: "@changesets/changelog-git",
      }),
    });

    for (const project of [github, chosen]) {
      const config = await loadConfig(project.root);

      await syncChangesetConfig(config);

      await config.context.filesystem.flush();
    }

    expect(JSON.parse(github.read(".changeset/config.json"))).toMatchObject({
      changelog: "@auaust/engrenage/changesets/changelog",
    });

    expect(JSON.parse(chosen.read(".changeset/config.json"))).toMatchObject({
      changelog: "@changesets/changelog-git",
    });
  });

  test("skips projects without changesets or without a config", async () => {
    const unconfigured = await loadConfig(
      createTemporaryProject(changesetsProject).root,
    );

    await syncChangesetConfig(unconfigured);

    expect(unconfigured.context.filesystem.changes()).toEqual([]);

    const unrelated = await loadConfig(
      createTemporaryProject({
        "engrenage.config.ts": "export default {};\n",
        "package.json": '{ "type": "module" }',
      }).root,
    );

    await syncChangesetConfig(unrelated);

    expect(unrelated.context.filesystem.changes()).toEqual([]);
  });
});
