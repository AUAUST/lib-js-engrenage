import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { filter, findIndex, flatMap, map } from "@auaust/toolkit/array";
import { includes, startsWith } from "@auaust/toolkit/string";

import { createBatiment } from "#bin/batiment";
import { createCommandHost } from "#project/structure";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";
import { loadRunConfig } from "#tools/extendo";

const batiment = createBatiment(async () => {
  return createCommandHost(await loadRunConfig());
});

const files = {
  "package.json": '{ "name": "project", "type": "module" }',
  "src/index.ts": "",
  "src/feature/index.ts": "",
  "src/mystery/a.ts": "",
};

function createProject(config: string, extra: Record<string, string> = {}) {
  const project = createTemporaryProject({
    ...files,
    ...extra,
    "engrenage.config.ts": `export default ${config};\n`,
  });

  mockCwd(project.root);
}

beforeEach(() => {
  process.exitCode = undefined;
});

afterEach(() => {
  vi.restoreAllMocks();
  process.exitCode = undefined;
});

describe("batiment map", () => {
  test("shows each file outside any role once, in the tree, under its cause", async () => {
    createProject('{ src: { strictness: "loose" } }', {
      "bin/tool/index.ts": "",
      "bin/tool/executable.ts": "",
      "src/feature/executable.ts": "",
      "src/feature/notes.md": "",
      "src/feature/other.ts": "",
    });

    const { messages } = await runDefinition(batiment, "map");

    const shown = filter(messages, ({ text }) => {
      return includes(text, "src/feature/");
    });

    expect(shown).toEqual(
      map(
        [
          "src/feature/executable.ts  mislocated (",
          "src/feature/notes.md  unselected language (",
          "src/feature/other.ts  unclassified (",
        ],
        (text) => {
          return expect.objectContaining({
            level: "log",
            text: expect.stringContaining(text),
          });
        },
      ),
    );
  });

  test("prints each environment as the project map's tree, with classification details", async () => {
    createProject(
      '{ src: { strictness: "loose", structure: { domains: { feature: { purpose: "A configured feature." } } } } }',
    );

    const { messages } = await runDefinition(batiment, "map");

    expect(messages.slice(0, 3)).toStrictEqual([
      {
        level: "log",
        text: "src/  [config]  (loose)",
        data: undefined,
      },
      {
        level: "log",
        text: "├─ feature  #feature/…  domain  [config]  A configured feature.",
        data: undefined,
      },
      {
        level: "log",
        text: "└─ mystery  #mystery/…  domain  [inferred]",
        data: undefined,
      },
    ]);
  });

  test("warns on a domain without a purpose without failing the check", async () => {
    createProject('{ src: { strictness: "loose" } }');

    const { warnings } = await runDefinition(batiment, "map", "--check");

    expect(warnings).toContain(
      "src/feature has no purpose: set one on its `domains` entry.",
    );

    expect(process.exitCode).toBeUndefined();
  });

  test("states the report's facts and diagnostics as data", async () => {
    createProject('{ src: { strictness: "loose" } }');

    const { entries } = await runDefinition(batiment, "map");

    const data = flatMap(entries, (entry) => {
      return entry.kind === "data" ? [entry.value] : [];
    });

    expect(data[0]).toMatchObject({
      facts: {
        structure: {
          src: { name: "src" },
        },
        cycles: [],
      },
      diagnostics: expect.arrayContaining(
        map(["src/feature", "src/mystery"], (path) => {
          return expect.objectContaining({
            severity: "warning",
            code: "missing-purpose",
            path,
          });
        }),
      ),
    });
  });

  test("does not warn on a domain with a purpose", async () => {
    createProject(
      '{ src: { strictness: "loose", structure: { purpose: "The code.", domains: { feature: { purpose: "A configured feature." }, mystery: { purpose: "Additional fixture files." } } } }, tooling: { structure: { purpose: "The config." } } }',
    );

    const { warnings } = await runDefinition(batiment, "map", "--check");

    expect(warnings).toStrictEqual([]);
  });

  test("fails the check on an unclassified directory of a strict environment", async () => {
    createProject("{}");

    const { messages } = await runDefinition(batiment, "map", "--check");

    expect(messages).toContainEqual(
      expect.objectContaining({
        level: "error",
        text: expect.stringContaining("src/mystery"),
      }),
    );

    expect(process.exitCode).toBe(1);
  });

  test("passes the check on the same directory under loose", async () => {
    createProject('{ src: { strictness: "loose" } }');

    await runDefinition(batiment, "map", "--check");

    expect(process.exitCode).toBeUndefined();
  });

  test.each([
    ["beside the root group's index", { "scripts/bar.ts": "" }],
    ["beside a nested group's index", { "scripts/bar/baz.ts": "" }],
    ["in a group's actions", { "scripts/bar/actions/baz.ts": "" }],
  ] as const)("passes the check on a module %s", async (_place, extra) => {
    createProject('{ src: { strictness: "loose" } }', {
      "scripts/index.ts": "",
      "scripts/bar/index.ts": "",
      ...extra,
    });

    await runDefinition(batiment, "map", "--check");

    expect(process.exitCode).toBeUndefined();
  });

  test("fails the check on a mirror directory lacking its counterpart", async () => {
    createProject('{ src: { strictness: "loose" }, tests: { mirror: true } }', {
      "tests/src/feature/x.test.ts": "",
      "tests/src/ghost/y.test.ts": "",
    });

    await runDefinition(batiment, "map", "--check");

    expect(process.exitCode).toBe(1);
  });

  test("prints each workspace's tree with its aliases, failing the check on its unclassified directory", async () => {
    createProject(
      '{ src: { strictness: "loose" }, workspaces: { globs: { theme: { name: "{dir}" } } } }',
      {
        "theme/.workspace.json": '{ "src": { "strictness": "strict" } }',
        "theme/package.json": '{ "name": "theme" }',
        "theme/src/index.ts": "",
        "theme/src/feature/index.ts": "",
        "theme/src/mystery/a.ts": "",
      },
    );

    const { messages } = await runDefinition(batiment, "map", "--check");

    const lines = map(messages, ({ text }) => text);
    const start = findIndex(lines, (line) => startsWith(line, "theme/src/"));

    expect(lines[0]).toBe("src/  [config]  (loose)");

    expect(lines.slice(start - 1, start + 3)).toEqual([
      "",
      "theme/src/  [config]  (strict)",
      "├─ feature  #feature/…  domain  [inferred]",
      "└─ mystery  #mystery/…  unclassified  [inferred]",
    ]);

    expect(process.exitCode).toBe(1);
  });

  test("prints a workspace's blocking error its tree does not show", async () => {
    createProject(
      '{ src: { strictness: "loose" }, workspaces: { globs: { theme: { name: "{dir}" } } } }',
      {
        "theme/.workspace.json": '{ "src": { "dirs": ["app", "lib"], "strictness": "loose" } }',
        "theme/package.json": '{ "name": "theme" }',
        "theme/app/feature/index.ts": "",
        "theme/lib/feature/index.ts": "",
      },
    );

    const { messages } = await runDefinition(batiment, "map", "--check");

    expect(filter(messages, ({ level }) => level === "error")).toMatchObject([
      {
        text: expect.stringContaining(
          "theme/app/feature and theme/lib/feature hold the same path",
        ),
      },
    ]);

    expect(process.exitCode).toBe(1);
  });

  test("fails the check on two workspaces depending on each other, printing the cycle", async () => {
    createProject(
      '{ src: { strictness: "loose" }, workspaces: { globs: { "{lib,theme}": { name: "{dir}" } } } }',
      {
        "lib/.workspace.json": "{}",
        "lib/package.json": '{ "name": "lib", "dependencies": { "theme": "workspace:*" } }',
        "theme/.workspace.json": "{}",
        "theme/package.json": '{ "name": "theme", "dependencies": { "lib": "workspace:*" } }',
      },
    );

    const { messages } = await runDefinition(batiment, "map", "--check");

    expect(filter(messages, ({ level }) => level === "error")).toMatchObject([
      { text: "scopes depending on each other: lib → theme → lib" },
    ]);

    expect(process.exitCode).toBe(1);
  });
});
