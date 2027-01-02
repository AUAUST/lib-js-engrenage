import { existsSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { syncAgents } from "@auaust/engrenage/metalbrain";
import { createRolePreset, entry } from "@auaust/engrenage/roles";
import {
  at,
  filter,
  findLast,
  indexOf,
  map as toolkitMap,
} from "@auaust/toolkit/array";
import { includes, split, startsWith, trim } from "@auaust/toolkit/string";

import { createMappedProject } from "#tests/helpers/createMappedProject.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";
import { syncMappedProject } from "#tests/helpers/syncMappedProject.ts";
import { syncProjectMap } from "#tests/helpers/syncProjectMap.ts";

const handlers = createRolePreset({
  name: "handlers",
  exports: "named-match",
  purpose: "Request handlers.",
});

const workspacePlaceholder = "{dir}";

const overviewFile = ".claude/rules/project-map.md";

const sourceFile = ".claude/rules/project-map/src.md";

describe("project map", () => {
  test("renders the overview and the src map from the structure", async () => {
    const { project } = await syncMappedProject();

    const overview = project.read(overviewFile);
    const map = project.read(sourceFile);

    expect(overview).toContain("| `peer`");
    expect(overview).toContain("| `src`");
    expect(overview).toContain(".claude/rules/project-map/src.md");
    expect(overview).toMatch(/^---\npaths:\n {2}- src\/\*\*\n/u);
    expect(map).toContain("paths:\n  - src/**");
    expect(map).toContain("base < *");

    expect(map).toContain("isolated/  #isolated/…  [isolated]  one two");

    expect(map).toContain("feature*  The feature.");
    expect(overview).toContain("| `handlers` | Request handlers. |");
    expect(map).not.toContain("| Role |");
  });

  test("groups identical role contracts across environments and retains different levels", async () => {
    const common = JSON.stringify([entry(), handlers({ effects: "confined" })]);

    const different = JSON.stringify([
      entry(),
      handlers({ effects: "effectful" }),
    ]);

    const { project } = await syncProjectMap(
      createTemporaryProject({
        "package.json": '{ "name": "project", "type": "module" }',
        "engrenage.config.ts": `export default {
        preset: "library",
        agents: { preferred: ["claude"] },
        src: { roles: ${common} },
        scripts: { roles: ${common} },
        tests: { mirror: false, roles: ${different} },
      };`,
        "src/feature/index.ts": "",
        "scripts/task/index.ts": "",
        "tests/feature/index.ts": "",
      }),
    );

    const rows = filter(split(project.read(overviewFile), "\n"), (line) => {
      return startsWith(line, "| `handlers` |");
    });

    expect(rows).toHaveLength(2);

    expect(rows).toContain(
      "| `handlers` | Request handlers. |  |  | values `named-match`, types `named-match` | confined |  | `src`, `scripts` |",
    );

    expect(rows).toContain(
      "| `handlers` | Request handlers. |  |  | values `named-match`, types `named-match` | effectful |  | `tests` |",
    );
  });

  test("renders nested file globs as written, global file roles and root tooling paths", async () => {
    const { project } = await syncProjectMap(
      createTemporaryProject({
        "package.json": '{ "name": "project", "type": "module" }',
        "engrenage.config.ts": `export default {
        preset: "library",
        agents: { preferred: ["claude"] },
        src: { roles: [
          { name: "constants", file: "constants.ts", effects: "pure", public: true },
          { name: "config", roles: [{
            name: "definers",
            file: "define<Domain>Config.ts",
            effects: { evaluation: "pure", invocation: "effectful" }
          }] }
        ] },
        tooling: { dirs: ["."], files: ["engrenage.config.ts"] },
      };`,
        "src/constants.ts": "",
        "src/feature/index.ts": "",
        "src/feature/config/defineFeatureConfig.ts": "",
      }),
    );

    expect(project.read(overviewFile)).toContain(
      "| `config/definers` |  | `define<Domain>Config.ts` |  |  | evaluation pure, invocation effectful |",
    );

    expect(project.read(sourceFile)).toContain(
      "(global roles: *.d.ts *.config.ts .config/*.ts tsconfig.json tsconfig.*.json constants.ts)",
    );

    expect(project.read(".claude/rules/project-map/tooling.md")).toContain(
      "  - engrenage.config.ts",
    );
  });

  test("lists and describes the configured effect levels", async () => {
    const { project } = await syncProjectMap(
      createTemporaryProject({
        "package.json": '{ "name": "project", "type": "module" }',
        "engrenage.config.ts": `export default {
        preset: "library",
        agents: { preferred: ["claude"] },
        structure: { effects: { levels: [
          "pure",
          { name: "logging", purpose: "Write logs only." },
          "printing",
          "confined",
          "observing",
          "effectful",
        ] } },
      };`,
        "src/feature/index.ts": "",
      }),
    );

    const overview = project.read(overviewFile);

    expect(overview).toContain(
      "Effect levels, purest first: `pure` < `logging` < `printing` < `confined` < `observing` < `effectful`.",
    );

    expect(overview).toContain("- `logging`: Write logs only.");
  });

  test("renders companions and barrel options", async () => {
    const { project } = await syncProjectMap(
      createTemporaryProject({
        "package.json": '{ "name": "project", "type": "module" }',
        "engrenage.config.ts": `export default {
        preset: "library",
        agents: { preferred: ["claude"] },
        src: { roles: [
          { name: "guards", companions: "src/assert/assert<Name>.ts" },
          { name: "models", index: true, public: true, subpath: "root" },
          { name: "notes" },
        ] },
      };`,
        "src/feature/index.ts": "",
      }),
    );

    const overview = project.read(overviewFile);

    expect(overview).toContain(
      "| `guards` |  |  | `src/assert/assert<Name>.ts` |  |",
    );

    expect(overview).toContain(
      "| `models` |  |  |  | `index`, subpath `root` |",
    );

    expect(overview).toContain("| `notes` |  |  |  |  |");
  });

  test("omits a tooling map and link when neither directories nor root files match", async () => {
    const { project } = await syncProjectMap(
      createTemporaryProject({
        "package.json": '{ "name": "project", "type": "module" }',
        "engrenage.config.ts": `export default {
        preset: "library", agents: { preferred: ["claude"] },
        tooling: { dirs: [".", "missing-tooling"], files: ["missing.config.ts"] },
      };`,
        "src/feature/index.ts": "",
      }),
    );

    expect(
      existsSync(project.resolve(".claude/rules/project-map/tooling.md")),
    ).toBe(false);

    expect(project.read(overviewFile)).not.toContain(
      ".claude/rules/project-map/tooling.md",
    );
  });

  test("writes no map for an environment without files and removes a stale one", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": `export default {
        preset: "library", agents: { preferred: ["claude"] },
        scripts: { roles: [] },
      };`,
      "src/feature/index.ts": "",
      ".claude/rules/project-map/scripts.md": "stale\n",
    });

    await syncProjectMap(project);

    expect(
      existsSync(project.resolve(".claude/rules/project-map/scripts.md")),
    ).toBe(false);
  });

  test.each([true, false])(
    "renders enforced grants for published=%s",
    async (published) => {
      const project = createMappedProject(0, published);

      project.write("data/.gitkeep", "");
      project.write("scripts/run.ts", "");
      project.write("tests/run.test.ts", "");

      await syncProjectMap(project);

      const overview = project.read(overviewFile);

      const lines = split(overview, "\n");

      function cells(prefix: string) {
        return toolkitMap(
          split(
            findLast(lines, (line) => {
              return startsWith(line, prefix);
            }),
            "|",
          ),
          (cell) => {
            return trim(cell);
          },
        );
      }

      const column = indexOf(cells("| from / to |"), "data") ?? -1;

      expect(cells("| `src` |")?.[column]).toBe("yes");

      expect(includes(overview, "## Test files")).toBe(published);
      expect(overview).toContain("the package name and its subpaths");

      expect(overview).toContain("the target's index and public roles");

      expect(overview).not.toContain("⚠");
      expect(overview).not.toContain("Lint enforces every rule");

      if (!published) {
        return;
      }

      expect(overview).toContain("| source and dist |");
      expect(overview).toContain("| source |");
      expect(overview).toContain("| dist |");

      const never = at(cells("| `**/*.test.ts` |"), -2);

      expect(never).toContain("`scripts`");
      expect(never).toContain("`tooling`");
    },
  );

  test("renders each namespace's and domain's debt beside its purpose", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": `export default {
        preset: "library",
        agents: { preferred: ["claude"] },
        src: { structure: { purpose: "The code.", debt: "Hosts a tool." } },
      };`,
      "src/feature/index.ts": "",
      "src/feature/.domain.json": '{ "debt": "Belongs elsewhere." }',
      "data/.namespace.json": '{ "purpose": "Shipped files.", "debt": "Too broad." }',
      "data/a.json": "{}",
    });

    await syncProjectMap(project);

    const overview = project.read(overviewFile);
    const source = project.read(sourceFile);

    expect(overview).toContain("| `src` | The code.  [debt: Hosts a tool.] |");

    expect(overview).toContain(
      "| `data` | Shipped files.  [debt: Too broad.] |",
    );

    expect(source).toContain("src/  The code.  [debt: Hosts a tool.]");
    expect(source).toContain("└─ feature  [debt: Belongs elsewhere.]");
  });

  test("renders each role's and workspace's debt beside its purpose", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": `export default {
        preset: "library",
        agents: { preferred: ["claude"] },
        workspaces: {
          globs: {
            "extensions/*": { name: "@x/${workspacePlaceholder}", debt: "Hosted here." },
          },
        },
        src: {
          roles: ${renderCodeRoles(handlers({ debt: "Too generic." }))},
          structure: { purpose: "The code." },
        },
      };`,
      "src/feature/index.ts": "",
      "src/feature/handlers/run.ts": "",
      "extensions/a/package.json": '{ "name": "@x/a", "type": "module" }',
      "extensions/a/.workspace.json": '{ "purpose": "The extension." }',
    });

    await syncProjectMap(project);

    const overview = project.read(overviewFile);

    expect(overview).toContain(
      "| `handlers` | Request handlers.  [debt: Too generic.] |",
    );

    expect(overview).toContain(
      "| `extensions/a` | The extension.  [debt: Hosted here.] | none |",
    );
  });

  test("omits the test files section without a test namespace", async () => {
    const project = createMappedProject();

    await syncProjectMap(project);

    expect(project.read(overviewFile)).not.toContain("## Test files");
  });

  test("tags a domain collecting roles in the src map", async () => {
    const { project } = await syncProjectMap(
      createTemporaryProject({
        "package.json": '{ "name": "project", "type": "module" }',
        "engrenage.config.ts": `export default {
  preset: "library",
  agents: { preferred: ["claude"] },
  src: {
    roles: ${renderCodeRoles(entry(), handlers({ collected: true, public: true }))},
    structure: {
      domains: { guard: { purpose: "The guards.", public: true, collects: ["handlers"] } },
    },
  },
};\n`,
        "src/guard/handlers/run.ts": "",
      }),
    );

    expect(project.read(sourceFile)).toContain(
      "guard*[collects: handlers]  The guards.",
    );
  });

  test("reports a stale or extra map as synced and a fresh one as unchanged", async () => {
    const { project, config } = await syncMappedProject();

    await config.context.filesystem.write(sourceFile, "stale\n");

    await config.context.filesystem.write(
      ".claude/rules/project-map/gone.md",
      "extra\n",
    );

    await config.context.filesystem.flush();

    await syncAgents(config);

    expect(await config.context.filesystem.flush()).toEqual(
      expect.arrayContaining([
        {
          file: sourceFile,
          status: "synced",
        },
        {
          file: ".claude/rules/project-map/gone.md",
          status: "deleted",
        },
      ]),
    );

    await syncAgents(config);

    expect(config.context.filesystem.discard()).toEqual([]);
    expect(project.read(sourceFile)).toContain("# Project map: src");
  });
});
