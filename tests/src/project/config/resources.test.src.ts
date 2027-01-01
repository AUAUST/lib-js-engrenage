import { existsSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { filter, join, map } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";

import { stateDirectory } from "#project/config/constants";
import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { fillBlocks } from "#tests/helpers/fillBlocks.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";

function createConfig(extensions: readonly unknown[]) {
  return createProjectConfig({
    root: hostMetalbrain(
      createTemporaryProject({
        "package.json": JSON.stringify({ name: "resources" }),
      }),
    ).root,
    raw: { extensions },
    configFile: undefined,
  });
}

function sharedFile(name: string) {
  return {
    name,
    owns: {
      files: {
        [`${name}.shared`]: {
          locate: () => {
            return { file: "shared.txt" };
          },
        },
      },
    },
  };
}

describe("file resources", () => {
  test("fails when two resources are located at one file", async () => {
    const config = createConfig([sharedFile("first"), sharedFile("second")]);

    await expect(config.resolve("resources")).rejects.toThrow(
      'File resources "first.shared" of first and "second.shared" of second are both located at shared.txt',
    );
  });

  test("leaves out the resources of an inactive owner", async () => {
    const config = createConfig([
      {
        name: "gated-fixture",
        when: {
          installed: "absent-package",
        },
        owns: {
          files: {
            gated: {
              locate: () => {
                return { file: "gated.txt" };
              },
            },
          },
        },
      },
    ]);

    const resources = await config.resolve("resources");

    expect(map(resources.list(), ({ name }) => name)).not.toContain("gated");

    expect(resources.get("gated")).toBeUndefined();

    expect(() => resources.get("nope")).toThrow('Unknown file resource "nope"');
  });

  test("fails the reads of a resource that cannot be located only", async () => {
    const rejection = new Error("unreadable");

    const config = createConfig([
      {
        name: "broken-fixture",
        owns: {
          files: {
            broken: {
              committed: false,
              locate: () => {
                throw rejection;
              },
            },
            fine: {
              locate: () => {
                return { file: "fine.txt" };
              },
            },
          },
        },
      },
    ]);

    const resources = await config.resolve("resources");

    expect(resources.get("fine")?.location).toEqual({
      file: "fine.txt",
    });

    expect(resources.path("fine")).toBe(config.context.path("fine.txt"));

    const failure = expect.objectContaining({
      message: 'File resource "broken" of broken-fixture cannot be located: unreadable',
      cause: rejection,
    });

    expect(() => resources.get("broken")).toThrow(failure);
    expect(() => resources.path("broken")).toThrow(failure);
    expect(() => resources.list()).toThrow(failure);

    expect(() => resources.list({ committed: false })).toThrow(failure);

    expect(
      map(resources.list({ generated: true }), ({ name }) => name),
    ).not.toContain("broken");
  });

  test("defaults the Git flags and lists the resources declaring them", async () => {
    const config = createConfig([
      {
        name: "flags-fixture",
        owns: {
          files: {
            plain: {
              locate: () => {
                return { file: "plain.txt" };
              },
            },
            log: {
              appendOnly: true,
              locate: () => {
                return { file: "log.md" };
              },
            },
          },
        },
      },
    ]);

    const resources = await config.resolve("resources");

    expect(resources.get("plain")).toMatchObject({
      appendOnly: false,
      diffed: true,
    });

    const appended = map(resources.list({ appendOnly: true }), ({ name }) => {
      return name;
    });

    expect(appended).toContain("log");
    expect(appended).not.toContain("plain");
  });

  test("locates the resources of an owner its staged manifest activates", async () => {
    const config = createConfig([]);

    const before = await config.resolve("resources");

    expect(before.get("CHANGELOG.md")).toBeUndefined();

    await config.context.filesystem.write(
      config.context.path("package.json"),
      JSON.stringify({
        name: "resources",
        devDependencies: { "@changesets/cli": "1.0.0" },
      }),
    );

    const after = await config.resolve("resources");

    expect(after.get("CHANGELOG.md")?.owner).toBe("tools/changesets");
  });

  test("fails only the resources of an owner with unmet requirements", async () => {
    const config = createConfig([
      {
        name: "needs-eslint",
        requires: ["tools/eslint"],
        owns: {
          files: {
            "needs.out": {
              committed: false,
              locate: () => {
                return toPromise({ file: "needs.out" });
              },
            },
          },
        },
      },
    ]);

    const resources = await config.resolve("resources");

    const failure = expect.objectContaining({
      message: 'File resource "needs.out" of needs-eslint cannot be located: needs-eslint requires tools/eslint, which is inactive: install eslint',
      cause: expect.any(Error),
    });

    expect(() => resources.get("needs.out")).toThrow(failure);

    expect(() => resources.list({ committed: false })).toThrow(failure);

    expect(() => resources.get("gitignore")).not.toThrow();
    expect(() => resources.list({ generated: true })).not.toThrow();
  });

  test("locates a scoped resource in the workspace alone activating its owner, project resources at the root alone", async () => {
    const project = hostMetalbrain(
      createTemporaryProject({
        "package.json": JSON.stringify({ name: "root", type: "module" }),
        "src/index.ts": "export {};\n",
        "theme/package.json": JSON.stringify({ name: "theme", type: "module" }),
        "theme/.workspace.json": JSON.stringify({ preset: "library" }),
        "theme/src/index.ts": "export {};\n",
      }),
    );

    const config = createProjectConfig({
      root: project.root,
      raw: withSourceRuntime({
        extensions: [
          {
            name: "scoped-fixture",
            when: {
              preset: "library",
            },
            owns: {
              files: {
                "scoped.out": {
                  committed: false,
                  scope: "scoped",
                  locate: () => {
                    return { file: "scoped.out" };
                  },
                },
              },
            },
          },
        ],
        workspaces: {
          globs: {
            theme: { name: "theme" },
          },
        },
      }),
      configFile: undefined,
    });

    const resources = await config.resolve("resources");

    expect(
      map(
        filter(resources.list({ committed: false }), ({ name }) => {
          return name === "scoped.out";
        }),
        ({ location }) => {
          return location;
        },
      ),
    ).toEqual([{ file: "theme/scoped.out" }]);

    expect(
      map(
        filter(resources.list(), ({ name }) => {
          return name === "package.json";
        }),
        ({ location }) => {
          return location;
        },
      ),
    ).toEqual([{ file: "package.json" }]);

    expect(resources.get("scoped.out")).toBeUndefined();
  });

  test("fails on a part of a file closed to parts", () => {
    expect(() => {
      return createConfig([
        {
          name: "closed-fixture",
          owns: {
            files: {
              closed: {
                locate: () => {
                  return { file: "closed.json" };
                },
              },
            },
          },
        },
        {
          name: "writer-fixture",
          owns: {
            parts: { "closed#field": true },
          },
        },
      ]);
    }).toThrow(
      'writer-fixture owns part "closed#field", but closed-fixture does not open "closed" to parts',
    );
  });

  test("fails on a part of an unowned file", () => {
    expect(() => {
      return createConfig([
        {
          name: "writer-fixture",
          owns: {
            parts: { "missing#field": true },
          },
        },
      ]);
    }).toThrow(
      'writer-fixture owns part "missing#field" of "missing", which no extension owns',
    );
  });
});

describe("state resources", () => {
  function createStateProject() {
    const project = createTemporaryProject({
      "package.json": JSON.stringify({ name: "state" }),
      ".gitignore": "# @ignore project\n# @end\n",
    });

    const config = createProjectConfig({
      root: project.root,
      raw: {
        extensions: [
          {
            name: "state-fixture",
            owns: {
              files: {
                "state.snapshot": {
                  locate: () => {
                    return {
                      file: `${stateDirectory}/snapshot.json`,
                    };
                  },
                },
                "state.manifest": {
                  committed: false,
                  locate: () => {
                    return {
                      file: `${stateDirectory}/manifest.json`,
                    };
                  },
                },
              },
            },
          },
        ],
      },
      configFile: undefined,
    });

    return { project, config };
  }

  test("a staged write of an artefact creates the state directory", async () => {
    const { project, config } = createStateProject();

    const resources = await config.resolve("resources");

    expect(existsSync(project.resolve(stateDirectory))).toBe(false);

    await config.context.filesystem.write(
      resources.path("state.snapshot"),
      "{}\n",
    );

    await config.context.filesystem.flush();

    expect(project.read(`${stateDirectory}/snapshot.json`)).toBe("{}\n");
  });

  test("ignores the local-only artefacts only", async () => {
    const { config } = createStateProject();

    expect(await fillBlocks(config, ".gitignore")).toBe(
      join(
        [
          "# @ignore project",
          "",
          "# Coverage",
          "/coverage",
          "",
          "# Linked checkouts",
          "/.config/engrenage/links.json",
          "",
          "# state-fixture",
          `/${stateDirectory}/manifest.json`,
          "",
          "# @end",
          "",
        ],
        "\n",
      ),
    );
  });
});
