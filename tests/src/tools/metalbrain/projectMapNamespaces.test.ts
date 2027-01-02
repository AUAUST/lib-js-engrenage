import { existsSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { components, entry } from "@auaust/engrenage/roles";
import {
  filter,
  find,
  indexOf,
  map as toolkitMap,
} from "@auaust/toolkit/array";
import {
  endsWith,
  includes,
  split,
  startsWith,
  trim,
} from "@auaust/toolkit/string";

import { createMappedProject } from "#tests/helpers/createMappedProject.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createWorkspaceProject } from "#tests/helpers/createWorkspaceProject.ts";
import { syncMappedProject } from "#tests/helpers/syncMappedProject.ts";
import { syncProjectMap } from "#tests/helpers/syncProjectMap.ts";

const workspacePlaceholder = "{dir}";

const overviewFile = ".claude/rules/project-map.md";

const sourceFile = ".claude/rules/project-map/src.md";

describe("project map of namespaces and domains", () => {
  test("maps each workspace's top-level namespaces and their rights", async () => {
    const project = createWorkspaceProject({
      "engrenage.config.ts": `export default {
        preset: "library",
        agents: { preferred: ["claude"] },
        workspaces: { globs: { theme: { name: "${workspacePlaceholder}" } } },
      };`,
      "theme/src/cart/index.ts": "",
      "theme/src/cart/.domain.json": '{ "purpose": "The cart." }',
      "theme/src/ui/button/index.ts": "",
      "theme/data/.namespace.json": '{ "kind": "foreign", "purpose": "Builds the fonts." }',
      "theme/data/build.py": "",
    });

    await syncProjectMap(project);

    const map = project.read(".claude/rules/project-map/theme/src.md");

    expect(map).toMatch(/^---\npaths:\n {2}- theme\/src\/\*\*\n---\n/u);
    expect(map).toContain("# Project map: theme/src");
    expect(map).toContain("cart  The cart.");
    expect(map).toContain("ui/");

    expect(project.read(".claude/rules/project-map/theme/data.md")).toContain(
      "# Project map: theme/data",
    );

    const overview = project.read(overviewFile);
    const lines = split(overview, "\n");

    const columns = split(
      find(lines, (line) => {
        return startsWith(line, "| from / to |");
      }),
      " | ",
    );

    const cells = split(
      find(lines, (line) => {
        return endsWith(line, "project-map/theme/src.md` |");
      }),
      " | ",
    );

    const cell = (category: string) => {
      return cells?.[indexOf(columns, category) ?? -1];
    };

    expect(cell("public-entries")).toBe("yes");
    expect(cell("theme/src")).toBe("yes");
    expect(cell("internal-aliases")).toBe("never");
    expect(cell("dist-artefacts")).toBe("never");

    expect(overview).toContain(
      "| `theme/src` | the theme/src namespace's files |",
    );

    expect(overview).toContain("  - theme/src/**");
  });

  test("maps a foreign namespace of a project without a structured one", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": `export default {
        preset: "library",
        agents: { preferred: ["claude"] },
        tooling: { files: [] },
      };`,
      "data/.namespace.json": '{ "kind": "foreign", "purpose": "Builds the fonts." }',
      "data/build.py": "",
    });

    await syncProjectMap(project);

    expect(project.read(".claude/rules/project-map/data.md")).toContain(
      "# Project map: data",
    );

    expect(existsSync(project.resolve(overviewFile))).toBe(false);
  });

  test("renders each environment's and workspace's purpose", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": `export default {
        preset: "library",
        agents: { preferred: ["claude"] },
        workspaces: { globs: { "extensions/*": { name: "@x/${workspacePlaceholder}" } } },
        src: { structure: { purpose: "The code." } },
      };`,
      "src/feature/index.ts": "",
      "data/.namespace.json": '{ "purpose": "Shipped JSON | YAML files." }',
      "data/a.json": "{}",
      "extensions/a/package.json": '{ "name": "@x/a", "type": "module" }',
      "extensions/a/.workspace.json": '{ "purpose": "The extension." }',
    });

    await syncProjectMap(project);

    const overview = project.read(overviewFile);

    expect(overview).toContain("| `src` | The code. |");
    expect(overview).toContain("| `data` | Shipped JSON \\| YAML files. |");
    expect(overview).toContain("| `extensions/a` | The extension. | none |");
    expect(project.read(sourceFile)).toContain("src/  feature  The code.");
  });

  test("renders each directory of a namespace with its own purpose and global roles", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": `export default {
        preset: "library",
        agents: { preferred: ["claude"] },
        environments: {
          src: { dirs: ["src"] },
          admin: {
            preset: "src",
            dirs: ["admin"],
            languages: [{ name: "typescript", options: { tsx: "preact" } }],
            execution: { syntax: "2026-10" },
          },
          storefront: { preset: "src", dirs: ["storefront"], languages: ["javascript"] },
        },
        src: {
          dirs: ["src", "admin", "storefront"],
          roles: ${JSON.stringify([entry(), components()])},
          omitRoles: ["enums"],
          structure: { purpose: "The app.", layers: ["src", "*"], domains: { ui: { public: true }, cart: { roles: { enable: ["components"] } } } },
        },
      };`,
      "src/.namespace.json": '{ "purpose": "The core." }',
      "src/core/index.ts": "",
      "src/core/components/Button.tsx": "",
      "admin/.namespace.json": '{ "purpose": "The App Home UI.", "roles": { "enable": ["components"] } }',
      "admin/components/Panel.tsx": "",
      "admin/ui/index.ts": "",
      "admin/ui/entry.ts": "",
      "storefront/cart/index.ts": "",
    });

    const { config } = await syncProjectMap(project);

    const { src } = await config.resolve("structure");

    const [core, admin] = src!.root.children;

    const coreDomain = find(core?.children, ({ name }) => name === "core");

    expect(
      find(coreDomain?.children, ({ name }) => name === "components")?.kind,
    ).not.toBe("role");

    expect(
      find(admin?.children, ({ name }) => name === "components")?.kind,
    ).toBe("role");

    const overview = project.read(overviewFile);

    expect(overview).toContain("| `src` | The app. |");
    expect(overview).toContain("| `src` › `src/` | The core. |");
    expect(overview).toContain("| `src` › `admin/` | The App Home UI. |");
    expect(overview).toContain("| `src` › `storefront/` |  |");

    const lines = split(project.read(sourceFile), "\n");

    const row = (prefix: string) => {
      return find(lines, (line) => includes(line, prefix)) ?? "";
    };

    expect(row("src  ")).not.toContain("admin/");
    expect(row("src/  ")).toContain("The core.");
    expect(row("src/  ")).toContain("constants.ts");
    expect(row("src/  ")).not.toContain("components");
    expect(row("admin/[")).toContain("(global roles: components constants.ts");
    expect(row("storefront/  ")).not.toContain("global roles");

    expect(
      filter(lines, (line) => includes(line, "[enables: components]")),
    ).toEqual([
      row("admin/[enables: components]"),
      row("cart[enables: components]"),
    ]);
  });

  test("seals a root namespace whose `.namespace.json` names the static kind", async () => {
    const project = createMappedProject();

    project.write("data/.namespace.json", '{ "kind": "static" }');
    project.write("data/a.json", "{}");
    project.write("scripts/run.ts", "");

    await syncProjectMap(project);

    const lines = split(project.read(overviewFile), "\n");

    const header = find(lines, (line) => startsWith(line, "| from / to |"));

    const column = indexOf(
      toolkitMap(split(header, "|"), (cell) => {
        return trim(cell);
      }),
      "data",
    );

    const rows = filter(lines, (line) => {
      return /^\| `[^*]/u.test(line) && endsWith(line, ".md` |");
    });

    expect(column).toBeGreaterThan(0);
    expect(rows.length).toBeGreaterThan(1);

    for (const row of rows) {
      expect(
        toolkitMap(split(row, "|"), (cell) => {
          return trim(cell);
        })[column ?? -1],
      ).toBe("never");
    }
  });

  test("peer domains add no line to the src map", async () => {
    const few = await syncMappedProject();

    const many = await syncMappedProject(10);

    expect(split(many.project.read(sourceFile), "\n")).toHaveLength(
      split(few.project.read(sourceFile), "\n")?.length ?? 0,
    );

    expect(split(many.project.read(overviewFile), "\n")).toHaveLength(
      split(few.project.read(overviewFile), "\n")?.length ?? 0,
    );
  });
});
