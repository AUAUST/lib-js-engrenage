import { describe, expect, test } from "vitest";

import { toPromise } from "@auaust/toolkit/async";
import { keys } from "@auaust/toolkit/object";

import { createRolePreset } from "#batiment/roles";
import { declareSection } from "#foundation/options";
import { createProjectConfig, type Extension } from "#project/config";
import { sourceOptionsSection } from "#project/environments/config/sections/sourceOptionsSection.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";

const helpers = createRolePreset({
  name: "helpers",
  purpose: "Helpers.",
});

const librarySection = declareSection({
  resolve() {
    return { active: true, dirs: ["lib"] };
  },
});

// @debt near-twin of the `site` fixture in `contributedEnvironments.test.src.ts`: an extension owning an environment key and its options key and contributing it under a kind; a shared test util would build both
const library: Extension = {
  name: "fixture/lib",
  owns: {
    keys: {
      "lib": {
        load() {
          return toPromise(librarySection);
        },
      },
      "lib.options": {
        input: "lib",
        load() {
          return toPromise(sourceOptionsSection);
        },
      },
    },
  },
  contributes: {
    namespaceKinds: [
      {
        name: "lib",
        level: "enforced",
        structure: "domains",
      },
    ],
    environmentPresets: [
      {
        name: "lib",
        languages: ["typescript"],
      },
    ],
    environments: [
      {
        name: "lib",
        title: "the library",
      },
    ],
  },
};

function createConfig(
  contribution: string,
  omitRoles: readonly string[],
  extensions: readonly Extension[] = [],
  environments: Record<string, unknown> = {},
) {
  const project = createTemporaryProject({
    "package.json": '{ "name": "project", "type": "module" }',
    "src/.gitkeep": "",
    "lib/.gitkeep": "",
  });

  return createProjectConfig({
    root: project.root,
    raw: withSourceRuntime({
      environments,
      traits: {
        enable: ["published"],
      },
      src: {
        omitRoles,
      },
      extensions: [
        ...extensions,
        {
          name: "helpers",
          contributes: {
            roles: [
              {
                name: contribution,
                load() {
                  return toPromise(helpers);
                },
                environments: ["src", "lib"],
              },
            ],
          },
        },
      ],
    }),
    configFile: undefined,
  });
}

describe("listDefaultRoles", () => {
  test("lets omitRoles drop a default role by the name of its contribution", async () => {
    const config = createConfig("helpers", ["entrypoint", "helpers"]);

    const roles = (await config.resolve("environmentRoles")).src?.roles;

    expect(roles).not.toHaveProperty("entrypoint");

    expect(roles).not.toHaveProperty("helpers");
  });

  test("rejects a contribution named after another role than its preset creates", async () => {
    const config = createConfig("helper", []);

    await expect(config.resolve("environmentRoles")).rejects.toThrow(
      'The "helper" roles contribution creates the "helpers" role',
    );
  });

  test("applies the defaults of the namespace kind named like an environment", async () => {
    const config = createConfig("helpers", [], [library]);

    const roles = (await config.resolve("environmentRoles")).lib?.roles;

    expect(roles).toHaveProperty("helpers");
  });

  test("applies no TypeScript role preset where the environment selects only javascript", async () => {
    const config = createConfig("helpers", [], [], {
      src: { languages: ["javascript"] },
    });

    const roles = (await config.resolve("environmentRoles")).src?.roles;

    expect(keys(roles ?? {})).toEqual(["helpers"]);

    const typescript = createConfig("helpers", []);

    expect(
      (await typescript.resolve("environmentRoles")).src?.roles,
    ).toHaveProperty("index");
  });
});
