import { describe, expect, test } from "vitest";

import { toPromise } from "@auaust/toolkit/async";

import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createGitRepository } from "#tests/helpers/createGitRepository.ts";
import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { listLocalFilePatterns } from "#tools/metalbrain/operations/listLocalFilePatterns.ts";

describe("listLocalFilePatterns", () => {
  test.each([
    {
      declared: true,
      own: [".ai/issues/", ".ai/handoffs/", ".ai/reports/"],
    },
    {
      declared: false,
      own: [],
    },
  ])(
    "appends metalbrain's directories to the .gitignore patterns, its package declared: $declared",
    async ({ declared, own }) => {
      const { project } = await createGitRepository(
        {
          "package.json": JSON.stringify({
            type: "module",
            ...(declared && {
              devDependencies: { "@auaust/metalbrain": "*" },
            }),
          }),
          ".gitignore": "node_modules\n",
        },
        [],
      );

      linkPackage(
        "@auaust/metalbrain",
        project.resolve("node_modules/@auaust/metalbrain"),
      );

      expect(
        await listLocalFilePatterns(await loadConfig(project.root)),
      ).toEqual(["node_modules", ...own]);
    },
  );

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
                        return toPromise({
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
