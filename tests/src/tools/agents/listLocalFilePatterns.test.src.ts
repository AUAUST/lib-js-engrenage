import { describe, expect, test } from "vitest";

import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createGitRepository } from "#tests/helpers/createGitRepository.ts";
import { listLocalFilePatterns } from "#tools/metalbrain/operations/listLocalFilePatterns.ts";

describe("listLocalFilePatterns", () => {
  test("appends the drafts, handoffs and reports directories to the .gitignore patterns", async () => {
    const { project } = await createGitRepository(
      {
        "package.json": '{"type":"module"}',
        ".gitignore": "node_modules\n",
      },
      [],
    );

    expect(await listLocalFilePatterns(await loadConfig(project.root))).toEqual(
      ["node_modules", ".ai/issues/", ".ai/handoffs/", ".ai/reports/"],
    );
  });

  test("composes the config's adjustment over a preset's, and protects none when disabled", async () => {
    const {
      project,
    } = await createGitRepository({ "package.json": '{"type":"module"}' }, []);

    function list(files: unknown) {
      return listLocalFilePatterns(
        createProjectConfig({
          root: project.root,
          configFile: undefined,
          raw: {
            preset: "fixture",
            extensions: [
              {
                name: "fixture",
                contributes: {
                  presets: [
                    {
                      name: "fixture",
                      traits: [],
                      load() {
                        return Promise.resolve({
                          git: {
                            local: { files: ["lower/"] },
                          },
                        });
                      },
                    },
                  ],
                },
              },
            ],
            git: {
              local: { files },
            },
          },
        }),
      );
    }

    expect(await list({ append: "own/" })).toEqual(["lower/", "own/"]);
    expect(await list(false)).toEqual([]);
  });
});
