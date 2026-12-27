import { describe, expect, test } from "vitest";

import { filter, flatMap, map } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { listTsconfigRegistrations } from "#project/environments/operations/listTsconfigRegistrations.ts";
import { reportStructure } from "#project/structure";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createGitRepository } from "#tests/helpers/createGitRepository.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { listLintIgnoredGlobs } from "#tools/eslint/operations/listLintIgnoredGlobs.ts";
import { listScannedFiles } from "#tools/jscpd";
import { createProjectCommentLister } from "#tools/metalbrain/adapters/createProjectCommentLister.ts";
import { syncAgents } from "#tools/metalbrain/integration";
import { createPrettierignorePresets } from "#tools/prettier";

async function createProject(
  registration: string,
  files: Readonly<Record<string, string>> = {},
) {
  const { project } = await createGitRepository(
    {
      "package.json": '{ "name": "project", "type": "module" }',
      ".gitignore": "node_modules\n.venv/\n",
      "engrenage.config.ts": `export default {
  preset: "library",
  agents: { preferred: ["claude"] },
  environments: { fonts: ${registration} },
};\n`,
      "src/index.ts": "export const one = 1;\n",
      "fonts/build.py": "import sys  # @debt probe\n",
      "fonts/settings.json": '{ "a": 1 }\n',
      "fonts/tool.ts": "export const one = 1;\n",
      "fonts/.venv/lib/site.py": "# @debt ignored\n",
      ...files,
    },
    [],
  );

  hostMetalbrain(project);

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  return { project, config };
}

describe(
  "foreign namespaces",
  { timeout: measuredTimeout({ secondsAlone: 2.9 }) },
  () => {
    test("maps a registered directory with its config purpose, outside every JavaScript check, its debt markers listed", async () => {
      const { project, config } = await createProject(
        '{ preset: "foreign", languages: ["python"], dirs: ["fonts"], purpose: "Builds the fonts with fontTools." }',
      );

      await syncAgents(config);

      await config.context.filesystem.flush();

      expect(project.read(".claude/rules/project-map.md")).toContain(
        "| `fonts` | Builds the fonts with fontTools. |",
      );

      expect(await listLintIgnoredGlobs(config)).toContain("fonts/**");

      const {
        project: prettierIgnores,
      } = await createPrettierignorePresets(config);

      expect(flatMap(prettierIgnores?.(), ({ globs }) => globs)).toContain(
        "/fonts/**",
      );

      expect(await listScannedFiles(config)).not.toContain("fonts/tool.ts");

      expect(
        map(await listTsconfigRegistrations(config), ({ name }) => name),
      ).not.toContain("fonts");

      expect(await createProjectCommentLister(config)()).toContainEqual(
        expect.objectContaining({
          file: "fonts/build.py",
          text: expect.stringContaining("@debt probe"),
        }),
      );
    });

    test("takes the purpose from the directory's .namespace.json, reporting nothing on its files", async () => {
      const { config } = await createProject(
        '{ preset: "foreign", languages: ["python"], dirs: ["fonts"] }',
        {
          "fonts/.namespace.json": '{ "purpose": "Builds the fonts." }',
        },
      );

      const context = await config.resolve("structure.context");

      const { tree } = await context.discover();

      expect(tree.scopes["."]?.namespaces).toContainEqual(
        expect.objectContaining({
          name: "fonts",
          kind: expect.objectContaining({ level: "foreign" }),
          purpose: "Builds the fonts.",
        }),
      );

      const { diagnostics } = await reportStructure(config);

      expect(
        filter(diagnostics, ({ path }) => startsWith(path, "fonts") === true),
      ).toEqual([]);
    });

    test("fails on a purpose stated for a registration placing no namespace", async () => {
      const { config } = await createProject(
        '{ preset: "src", dirs: ["fonts"], purpose: "Builds the fonts." }',
      );

      await expect(config.resolve("scopes")).rejects.toThrow(
        "environments.fonts sets purpose for a top-level namespace",
      );
    });
  },
);
