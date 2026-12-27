import { describe, expect, test } from "vitest";

import { find, map } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";

import { createProjectConfig } from "#project/config";
import { constants, types } from "#project/roles";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";

const fixture = {
  name: "preset-fixture",
  contributes: {
    presets: [
      {
        name: "fixture",
        traits: [],
        load() {
          return toPromise({
            src: {
              roles: [constants()],
              generated: ["preset/**"],
            },
            environments: {
              a: {
                preset: "node",
                dirs: ["a"],
                bundled: true,
              },
              b: {
                preset: "node",
                dirs: ["b"],
              },
            },
          });
        },
      },
    ],
  },
};

function createFixtureConfig(input: Readonly<Record<string, unknown>>) {
  return createProjectConfig({
    root: createTemporaryProject().root,
    raw: withSourceRuntime({
      extensions: [fixture],
      preset: "fixture",
      ...input,
    }),
    configFile: undefined,
  });
}

async function resolveSource(input: Readonly<Record<string, unknown>>) {
  const source = await createFixtureConfig(input).resolve("src.options");

  return {
    roles: "roles" in source ? map(source.roles, ({ name }) => name) : [],
    generated: "generated" in source ? source.generated : [],
  };
}

describe("preset values", () => {
  test("replace the default of the option at their input path", async () => {
    expect((await resolveSource({})).roles).toEqual(["constants"]);
  });

  test("yield to the input the config sets at that path", async () => {
    const { roles } = await resolveSource({
      src: { roles: [types()] },
    });

    expect(roles).toEqual(["types"]);
  });

  test("take the list adjustment the config sets at that path", async () => {
    const { generated } = await resolveSource({
      src: {
        generated: { append: ["config/**"] },
      },
    });

    expect(generated).toEqual(["preset/**", "config/**"]);
  });

  test("report the preset as the origin of a value only it sets", async () => {
    const preset = createFixtureConfig({});

    const configured = createFixtureConfig({
      src: { generated: ["config/**"] },
    });

    expect(await preset.origin("src.options", ["src", "generated"])).toEqual({
      kind: "default",
      source: 'preset "fixture"',
    });

    expect(
      await configured.origin("src.options", ["src", "generated"]),
    ).toEqual({ kind: "statement", source: configured.context.root });
  });

  test("register their environments beside the config's, which tunes them by field", async () => {
    const config = createFixtureConfig({
      environments: {
        a: { dirs: ["tuned"] },
        c: { preset: "node", dirs: ["c"] },
      },
    });

    const environments = await config.resolve("environments");

    expect(map(environments, ({ name }) => name)).toEqual(
      expect.arrayContaining(["a", "b", "c"]),
    );

    expect(find(environments, ({ name }) => name === "a")).toMatchObject({
      dirs: ["tuned"],
      bundled: true,
    });
  });
});
