import { execFileSync } from "node:child_process";

import { afterEach, describe, expect, test, vi } from "vitest";

import { join, map } from "@auaust/toolkit/array";

import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";

import engrenage from "#bin/engrenage";

const engrenageDirectory = "node_modules/@auaust/engrenage";

const changelog = join(
  [
    "# @auaust/engrenage",
    "",
    "## 0.4.0",
    "",
    "### Minor Changes",
    "",
    "- Remove! the `legacy` option (a1b2c3d4e)",
    "- Add a `fresh` option (b2c3d4e5f)",
    "",
    "## 0.3.0",
    "",
    "### Minor Changes",
    "",
    "- Change the config file name (c3d4e5f6a)",
    "  - Migrate: rename `old.config.ts` to `new.config.ts`",
    "",
    "## 0.2.0",
    "",
    "### Minor Changes",
    "",
    "- Change! the default preset (d4e5f6a7b)",
    "  - Migrate: set `preset` to keep the former one",
    "",
  ],
  "\n",
);

const notesFrom020 = join(
  [
    "Migration notes of @auaust/engrenage from 0.2.0 to 0.4.0:",
    "",
    "## 0.3.0",
    "- Change the config file name (c3d4e5f6a)",
    "  - Migrate: rename `old.config.ts` to `new.config.ts`",
    "",
    "## 0.4.0",
    "- Remove! the `legacy` option (a1b2c3d4e)",
  ],
  "\n",
);

const changelogPath = `${engrenageDirectory}/CHANGELOG.md`;

function createProject(files?: Record<string, string>) {
  const project = createTemporaryProject({
    "engrenage.config.ts": "export default {};\n",
    "package.json": JSON.stringify({ type: "module" }),
    [`${engrenageDirectory}/package.json`]: JSON.stringify({
      name: "@auaust/engrenage",
      version: "0.4.0",
    }),
    ...(files ?? { [changelogPath]: changelog }),
  });

  mockCwd(project.root);

  return project;
}

function lockEngrenage(version: string): string {
  return join(
    [
      "lockfileVersion: '9.0'",
      "",
      "importers:",
      "",
      "  .:",
      "    devDependencies:",
      "      '@auaust/engrenage':",
      "        specifier: ^0.2.0",
      `        version: ${version}`,
      "",
    ],
    "\n",
  );
}

const packageManagerDocument = join(
  [
    "---",
    "lockfileVersion: '9.0'",
    "",
    "importers:",
    "",
    "  .:",
    "    packageManagerDependencies:",
    "      pnpm:",
    "        specifier: ^12.26.0",
    "        version: 12.26.0",
    "",
    "---",
    "",
  ],
  "\n",
);

function commitAll(root: string): void {
  for (const args of [
    ["init", "--quiet"],
    ["add", "-A"],
    [
      "-c",
      "user.name=Test",
      "-c",
      "user.email=test@example.com",
      "commit",
      "--quiet",
      "-m",
      "initial",
    ],
  ]) {
    execFileSync("git", args, { cwd: root, stdio: "pipe" });
  }
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("engrenage migrations", () => {
  test("prints each breaking change and note after --from, oldest first", async () => {
    createProject();

    const {
      messages,
    } = await runDefinition(engrenage, "migrations", "--from", "0.2.0");

    expect(map(messages, ({ text }) => text)).toStrictEqual([notesFrom020]);
  });

  test("stops at --to, and fails past the installed version", async () => {
    createProject();

    const { messages } = await runDefinition(
      engrenage,
      "migrations",
      "--from",
      "0.2.0",
      "--to",
      "0.3.0",
    );

    expect(map(messages, ({ text }) => text)).toStrictEqual([
      join(
        [
          "Migration notes of @auaust/engrenage from 0.2.0 to 0.3.0:",
          "",
          "## 0.3.0",
          "- Change the config file name (c3d4e5f6a)",
          "  - Migrate: rename `old.config.ts` to `new.config.ts`",
        ],
        "\n",
      ),
    ]);

    await expect(
      runDefinition(
        engrenage,
        "migrations",
        "--from",
        "0.2.0",
        "--to",
        "0.5.0",
      ),
    ).rejects.toThrow("--to 0.5.0 is past the installed version 0.4.0");
  });

  test("fails naming the changelog's path when it is missing or in another format", async () => {
    const missing = createProject({});

    const github = createProject({
      [changelogPath]: join(
        [
          "# @auaust/engrenage",
          "",
          "## 0.4.0",
          "",
          "### Minor Changes",
          "",
          "- [#12](https://github.com/o/r/pull/12) [`a1b2c3d`](https://github.com/o/r/commit/a1b2c3d) Thanks [@someone](https://github.com/someone)! - Fresh option",
          "",
        ],
        "\n",
      ),
    });

    for (const project of [missing, github]) {
      mockCwd(project.root);

      await expect(
        runDefinition(engrenage, "migrations", "--from", "0.2.0"),
      ).rejects.toThrow(project.resolve(changelogPath));
    }
  });

  test("fails naming the release and path when a release in range holds no change line", async () => {
    const project = createProject({
      [changelogPath]: join(
        [
          changelog,
          "## 0.1.0",
          "",
          "### Minor Changes",
          "",
          "- 5c9da0d: Drop the `legacy` preset",
          "",
        ],
        "\n",
      ),
    });

    const {
      messages,
    } = await runDefinition(engrenage, "migrations", "--from", "0.2.0");

    expect(map(messages, ({ text }) => text)).toStrictEqual([notesFrom020]);

    const failure = runDefinition(engrenage, "migrations", "--from", "0.0.1");

    await expect(failure).rejects.toThrow(project.resolve(changelogPath));

    await expect(failure).rejects.toThrow("Release 0.1.0");
  });

  test("starts from the recorded installed version before the sync of an upgrade, in a project whose config the upgrade refuses", async () => {
    createProject({
      [changelogPath]: changelog,
      "engrenage.config.ts": 'export default { github: { repositories: { former: "owner/former" } } };\n',
      ".config/engrenage/migrations.json": JSON.stringify({
        "@auaust/engrenage": { installed: "0.2.0", from: "0.1.0" },
      }),
    });

    const { messages } = await runDefinition(engrenage, "migrations");

    expect(map(messages, ({ text }) => text)).toStrictEqual([notesFrom020]);
  });

  test("fails naming --from for a package without a recorded upgrade", async () => {
    createProject({
      [changelogPath]: changelog,
      "node_modules/@auaust/toolkit/package.json": JSON.stringify({
        name: "@auaust/toolkit",
        version: "1.0.0",
      }),
    });

    await expect(
      runDefinition(engrenage, "migrations", "@auaust/toolkit"),
    ).rejects.toThrow("--from");
  });
});

describe("engrenage sync migrations", () => {
  test("records the installed version on a first sync, printing no notes", async () => {
    const project = createProject();

    const { messages } = await runDefinition(engrenage, "sync", "migrations");

    expect(
      join(
        map(messages, ({ text }) => text),
        "\n",
      ),
    ).not.toContain("Migration notes");

    expect(
      JSON.parse(project.read(".config/engrenage/migrations.json")),
    ).toStrictEqual({
      "@auaust/engrenage": { installed: "0.4.0" },
    });
  });

  test.each([
    ["one document", ""],
    ["the package manager's document first", packageManagerDocument],
  ])(
    "prints the notes from the version the committed lockfile locks, without a record, in a lockfile of %s",
    async (_, prefix) => {
      const project = createProject({
        [changelogPath]: changelog,
        "pnpm-lock.yaml": prefix + lockEngrenage("0.2.0(typescript@6.0.3)"),
      });

      commitAll(project.root);

      const { messages } = await runDefinition(engrenage, "sync", "migrations");

      expect(map(messages, ({ text }) => text)).toContain(notesFrom020);

      expect(
        JSON.parse(project.read(".config/engrenage/migrations.json")),
      ).toStrictEqual({
        "@auaust/engrenage": { installed: "0.4.0", from: "0.2.0" },
      });
    },
  );

  test("records the installed version alone when the committed lockfile already locks it", async () => {
    const project = createProject({
      [changelogPath]: changelog,
      "pnpm-lock.yaml": lockEngrenage("0.4.0"),
    });

    commitAll(project.root);

    const { messages } = await runDefinition(engrenage, "sync", "migrations");

    expect(
      join(
        map(messages, ({ text }) => text),
        "\n",
      ),
    ).not.toContain("Migration notes");

    expect(
      JSON.parse(project.read(".config/engrenage/migrations.json")),
    ).toStrictEqual({
      "@auaust/engrenage": { installed: "0.4.0" },
    });
  });

  test("prints the notes of an upgrade once without changesets, then rereads them", async () => {
    const project = createProject({
      [changelogPath]: changelog,
      ".config/engrenage/migrations.json": JSON.stringify({
        "@auaust/engrenage": { installed: "0.2.0" },
      }),
    });

    const upgrade = await runDefinition(engrenage, "sync", "migrations");

    expect(map(upgrade.messages, ({ text }) => text)).toContain(notesFrom020);

    expect(
      JSON.parse(project.read(".config/engrenage/migrations.json")),
    ).toStrictEqual({
      "@auaust/engrenage": { installed: "0.4.0", from: "0.2.0" },
    });

    const later = await runDefinition(engrenage, "sync", "migrations");

    expect(map(later.messages, ({ text }) => text)).not.toContain(notesFrom020);

    const reread = await runDefinition(engrenage, "migrations");

    expect(map(reread.messages, ({ text }) => text)).toStrictEqual([
      notesFrom020,
    ]);
  });
});
