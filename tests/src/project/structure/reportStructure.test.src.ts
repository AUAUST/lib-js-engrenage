import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { reportStructure } from "#project/structure/operations/reportStructure.ts";
import { runStructureCheck } from "#project/structure/operations/runStructureCheck.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import type { StructureReport } from "#batiment/structure";

function graphDiagnostics(report: StructureReport) {
  const codes = new Set([
    "scope-cycle",
    "rights-cycle",
    "published-on-private",
  ]);

  return report.diagnostics
    .filter(({ code }) => codes.has(code))
    .map(({ severity, code, message }) => {
      return {
        severity,
        code,
        message,
      };
    });
}

function loadWorkspaces(
  packages: Readonly<Record<string, object>>,
  preset: Readonly<Record<string, object>> = {},
) {
  const files = Object.entries(packages).flatMap(([dir, manifest]) => {
    return [
      [`${dir}/.workspace.json`, JSON.stringify(preset[dir] ?? {})],
      [`${dir}/package.json`, JSON.stringify({ name: dir, ...manifest })],
    ] as const;
  });

  const project = createTemporaryProject({
    "package.json": '{ "name": "project", "type": "module" }',
    "src/index.ts": "",
    "engrenage.config.ts": 'export default { workspaces: { globs: { "{lib,theme}": { name: "{dir}" } } } };\n',
    ...Object.fromEntries(files),
  });

  return loadConfig(project.root);
}

async function loadProject() {
  const project = createTemporaryProject({
    "package.json": '{ "name": "project", "type": "module" }',
    "src/index.ts": "",
    "src/feature/index.ts": "",
    "engrenage.config.ts": 'export default { src: { strictness: "loose", structure: { purpose: "The code." } }, tooling: { structure: { purpose: "The config." } } };\n',
  });

  return loadConfig(project.root);
}

describe("reportStructure", () => {
  test("passes the check with a missing purpose under its warnings", async () => {
    const result = await runStructureCheck(await loadProject());

    expect(result).toEqual({
      ok: true,
      output: "",
      warnings: "src/feature has no purpose: set one on its `domains` entry.",
    });
  });

  test("keeps its facts, environments and node paths included, through JSON", async () => {
    const { facts } = await reportStructure(await loadProject());

    expect(facts.structure.src?.root.children.map(({ path }) => path)).toEqual([
      "src/feature",
    ]);

    const serialized = JSON.stringify(facts);

    expect(JSON.parse(serialized)).toEqual(facts);
  });

  test("reports a workspace's unclassified directory under its namespace ID", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "src/index.ts": "",
      "theme/.workspace.json": "{}",
      "theme/package.json": '{ "name": "theme" }',
      "theme/src/index.ts": "",
      "theme/src/mystery/a.ts": "",
      "engrenage.config.ts": 'export default { workspaces: { globs: { theme: { name: "{dir}" } } } };\n',
    });

    const config = await loadConfig(project.root);

    const { facts, diagnostics } = await reportStructure(config);

    expect(facts.structure["theme/src"]?.dirs).toEqual(["theme/src"]);
    expect(facts.structure.src?.dirs).toEqual(["src"]);

    expect(diagnostics.filter(({ severity }) => severity === "error")).toEqual([
      {
        severity: "error",
        code: "unclassified",
        message: "unclassified",
        namespace: "theme/src",
        path: "theme/src/mystery",
        files: [],
      },
    ]);

    expect(await runStructureCheck(config)).toMatchObject({
      ok: false,
      output: "theme/src/mystery  unclassified",
    });
  });

  test("reports two members of a workspace's namespace sharing an address", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "src/index.ts": "",
      "theme/.workspace.json": JSON.stringify({
        src: { dirs: ["app", "lib"], strictness: "loose" },
      }),
      "theme/package.json": '{ "name": "theme" }',
      "theme/app/feature/index.ts": "",
      "theme/lib/feature/index.ts": "",
      "engrenage.config.ts": 'export default { workspaces: { globs: { theme: { name: "{dir}" } } } };\n',
    });

    const {
      diagnostics,
    } = await reportStructure(await loadConfig(project.root));

    expect(
      diagnostics.filter(({ severity }) => severity === "error"),
    ).toMatchObject([
      {
        code: "shared-structure-path",
        namespace: "theme/src",
        files: ["theme/app/feature", "theme/lib/feature"],
      },
    ]);
  });

  test("reports two workspaces depending on each other besides the structure facts", async () => {
    const report = await reportStructure(
      await loadWorkspaces({
        lib: {
          dependencies: { theme: "workspace:*" },
        },
        theme: {
          devDependencies: { lib: "workspace:*" },
        },
      }),
    );

    expect(graphDiagnostics(report)).toEqual([
      {
        severity: "error",
        code: "scope-cycle",
        message: "scopes depending on each other: lib → theme → lib",
      },
    ]);

    expect(report.facts.structure.src?.name).toBe("src");
  });

  test("reports a cycle between the root and a workspace", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module", "devDependencies": { "theme": "workspace:*" } }',
      "src/index.ts": "",
      "theme/.workspace.json": "{}",
      "theme/package.json": '{ "name": "theme", "dependencies": { "project": "workspace:*" } }',
      "engrenage.config.ts": 'export default { workspaces: { globs: { theme: { name: "{dir}" } } } };\n',
    });

    const report = await reportStructure(await loadConfig(project.root));

    expect(graphDiagnostics(report)).toMatchObject([
      { message: "scopes depending on each other: . → theme → ." },
    ]);
  });

  test("reports a published workspace installing a private one, not one only its development needs", async () => {
    const published = {
      lib: { preset: "library" },
    };

    const installing = await loadWorkspaces(
      {
        lib: {
          dependencies: { theme: "workspace:*" },
        },
        theme: {},
      },
      published,
    );

    expect(graphDiagnostics(await reportStructure(installing))).toEqual([
      {
        severity: "error",
        code: "published-on-private",
        message: "published scope depending on an unpublished one: lib → theme",
      },
    ]);

    const developing = await loadWorkspaces(
      {
        lib: {
          devDependencies: { theme: "workspace:*" },
        },
        theme: {},
      },
      published,
    );

    expect(graphDiagnostics(await reportStructure(developing))).toEqual([]);
  });
});
