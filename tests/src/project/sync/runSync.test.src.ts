import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, test, vi } from "vitest";

import {
  filter,
  flatMap,
  indexOf,
  map,
  join as toolkitJoin,
} from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";
import { raw, split, trim } from "@auaust/toolkit/string";

import { createProjectConfig, type LoadedConfig } from "#project/config";
import { entrypoint, index } from "#project/roles";
import { runSync, settleChanges, type SyncDone } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { expectSettledSync } from "#tests/helpers/expectSettledSync.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { linkPrettier } from "#tests/helpers/linkPrettier.ts";
import { linkSourcePackage } from "#tests/helpers/linkSourcePackage.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";

vi.setConfig({ testTimeout: measuredTimeout({ secondsAlone: 2.3 }) });

function createTarget(
  name: string,
  runs: string[],
  edges: {
    reads?: readonly string[];
    produces?: readonly string[];
  } = {},
) {
  return {
    name,
    stage: "write",
    ...edges,
    load() {
      return toPromise(() => {
        runs.push(name);
      });
    },
  };
}

function createConfig(
  extensions: readonly unknown[],
  reporter = createTestReporter(),
) {
  return createProjectConfig({
    root: createTemporaryProject({
      "package.json": JSON.stringify({ name: "sync-fixture" }),
    }).root,
    raw: { extensions },
    configFile: undefined,
    reporter,
  });
}

function createFixture(...targets: readonly unknown[]) {
  const runs: string[] = [];
  const done: SyncDone[] = [];

  const extension = {
    name: "sync-fixture",
    owns: {
      files: {
        shared: {
          locate() {
            return toPromise({ file: "shared.txt" });
          },
        },
      },
    },
    contributes: {
      "sync.targets": [
        createTarget("reader", runs, { reads: ["shared"] }),
        createTarget("producer", runs, { produces: ["shared"] }),
        ...targets,
      ],
      "sync.done": [
        {
          load() {
            return toPromise((payload: SyncDone) => {
              done.push(payload);
            });
          },
        },
      ],
    },
  };

  return {
    extension,
    runs,
    done,
  };
}

describe("runSync", () => {
  test("runs a target after the producer of what it reads, then reports the targets that ran", async () => {
    const { extension, runs, done } = createFixture();

    await runSync(createConfig([extension]), {
      names: ["reader", "producer"],
    });

    expect(runs).toEqual(["producer", "reader"]);

    expect(map(done, ({ targets }) => targets)).toEqual([
      ["producer", "reader", "blocks"],
    ]);
  });

  test("formats the staged changes before emitting sync.done", async () => {
    const project = hostMetalbrain(
      createTemporaryProject({
        "package.json": JSON.stringify({
          name: "sync-fixture",
          devDependencies: { prettier: "*" },
        }),
      }),
    );

    linkPrettier(project.resolve("node_modules/prettier"));

    const seen: (string | undefined)[] = [];

    const config = createProjectConfig({
      root: project.root,
      raw: {
        extensions: [
          {
            name: "sync-fixture",
            contributes: {
              "sync.targets": [
                {
                  name: "writer",
                  stage: "write",
                  load() {
                    return toPromise(async ({ context }: LoadedConfig) => {
                      await context.filesystem.write(
                        "data.json",
                        '{\n  "list": [\n    "a"\n  ]\n}\n',
                      );
                    });
                  },
                },
              ],
              "sync.done": [
                {
                  load() {
                    return toPromise(async ({ config: done }: SyncDone) => {
                      seen.push(
                        await done.context.filesystem.read("data.json"),
                      );
                    });
                  },
                },
              ],
            },
          },
        ],
      },
      configFile: undefined,
      reporter: createTestReporter(),
    });

    await runSync(config, { names: ["writer"] });

    expect(seen).toEqual(['{\n  "list": ["a"]\n}\n']);
  });

  test("rejects an unknown target, listing the active ones", async () => {
    const { extension } = createFixture();

    await expect(
      runSync(createConfig([extension]), { names: ["nope"] }),
    ).rejects.toThrow(
      /^Unknown sync target "nope"; active targets: .*\bproducer, reader\b/u,
    );
  });

  test("rejects a target reading a name no extension declares", () => {
    const {
      extension,
    } = createFixture(createTarget("orphan", [], { reads: ["missing"] }));

    expect(() => createConfig([extension])).toThrow(
      `"orphan" from sync-fixture in slot "sync.targets" names "missing", which no extension declares in files or parts`,
    );
  });

  test("never runs nor accepts the target of an inactive extension", async () => {
    const { extension, runs } = createFixture();

    const gated = {
      name: "gated-fixture",
      when: {
        installed: "absent-package",
      },
      contributes: {
        "sync.targets": [createTarget("gated", runs)],
      },
    };

    const config = createConfig([extension, gated]);

    await expect(runSync(config, { names: ["gated"] })).rejects.toThrow(
      'Unknown sync target "gated"',
    );

    await runSync(config, { names: ["reader"] });

    expect(runs).toEqual(["reader"]);
  });

  test("flushes the written files when a check fails, then reports every failed check", async () => {
    const reporter = createTestReporter();

    const config = createConfig(
      [
        {
          name: "checked-fixture",
          contributes: {
            "sync.targets": [
              ...map(["first", "second"], (name) => {
                return {
                  name,
                  stage: "check",
                  load() {
                    return toPromise(() => {
                      throw new Error(`${name} violation`);
                    });
                  },
                };
              }),
              {
                name: "writer",
                stage: "write",
                load() {
                  return toPromise(async ({ context }: typeof config) => {
                    await context.filesystem.write("written.txt", "content\n");
                  });
                },
              },
            ],
          },
        },
      ],
      reporter,
    );

    const failures = await runSync(config);

    expect(map(failures, ({ target }) => target)).toEqual(["first", "second"]);

    await settleChanges(config, { check: false, failures });

    expect(
      filter(reporter.messages, ({ level }) => {
        return level === "error";
      }),
    ).toEqual([
      {
        level: "error",
        text: "failed: first\nfirst violation",
        data: undefined,
      },
      {
        level: "error",
        text: "failed: second\nsecond violation",
        data: undefined,
      },
    ]);

    expect(process.exitCode).toBe(1);

    expect(
      readFileSync(join(config.context.root, "written.txt"), "utf-8"),
    ).toBe("content\n");
  });

  test("rejects a failing write target without running the targets after it", async () => {
    const runs: string[] = [];

    const config = createConfig([
      {
        name: "failing-fixture",
        contributes: {
          "sync.targets": [
            {
              name: "broken",
              stage: "write",
              load() {
                return toPromise(() => {
                  throw new Error("broken write");
                });
              },
            },
            {
              name: "later",
              stage: "check",
              load() {
                return toPromise(() => {
                  runs.push("later");
                });
              },
            },
          ],
        },
      },
    ]);

    await expect(runSync(config)).rejects.toThrow("broken write");

    expect(runs).toEqual([]);
  });
});

describe("runSync with generated sources", () => {
  function createSourceProject(
    files: Record<string, string>,
    targets: readonly unknown[],
    done: SyncDone[] = [],
  ) {
    const project = hostMetalbrain(
      createTemporaryProject({
        "package.json": '{ "name": "@fixture/project", "type": "module" }',
        "tsconfig.json": "{}",
        "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
        ...files,
      }),
    );

    linkSourcePackage(project.resolve("node_modules/@auaust/engrenage"));

    return createProjectConfig({
      root: project.root,
      raw: {
        preset: "library",
        agents: {
          preferred: ["claude"],
        },
        environments: {
          src: {
            execution: { globals: "node", syntax: 24 },
          },
        },
        src: {
          roles: [index(), entrypoint()],
        },
        extensions: [
          {
            name: "generated-fixture",
            contributes: {
              "sync.targets": targets,
              "sync.done": [
                {
                  load() {
                    return toPromise((payload: SyncDone) => {
                      done.push(payload);
                    });
                  },
                },
              ],
            },
          },
        ],
      },
      configFile: undefined,
      reporter: createTestReporter(),
    });
  }

  function createGenerator(generate: (config: LoadedConfig) => Promise<void>) {
    return {
      name: "generator",
      stage: "generate",
      load() {
        return toPromise(async (config: LoadedConfig) => {
          await config.resolve("structure");

          await generate(config);
        });
      },
    };
  }

  test("settles the files derived from a generated source in one sync", async () => {
    const config = createSourceProject(
      {
        "src/entry.ts": "export const root = 1;\n",
        "src/modules/a/index.ts": "export const a = 1;\n",
      },
      [
        createGenerator(({ context }) => {
          return context.filesystem.write(
            "src/modules/a/entry.ts",
            "export const a = 1;\n",
          );
        }),
      ],
    );

    await settleChanges(config, {
      check: false,
      failures: await runSync(config),
    });

    const { root } = config.context;

    expect(readFileSync(join(root, "src/modules/a/entry.ts"), "utf-8")).toBe(
      "export const a = 1;\n",
    );

    expect(
      JSON.parse(readFileSync(join(root, "tsconfig.json"), "utf-8"))
        .compilerOptions.paths,
    ).toEqual({
      "@fixture/project": ["./src/entry.ts"],
      "@fixture/project/a": ["./src/modules/a/entry.ts"],
    });

    await expectSettledSync(config);
  });

  test("maps a generated source for agents in the sync generating it", () => {
    const project = hostMetalbrain(
      createTemporaryProject({
        "package.json": '{ "name": "@fixture/project", "type": "module" }',
        "tsconfig.json": "{}",
        "engrenage.config.ts": raw`import { entrypoint, index } from ${JSON.stringify(import.meta.resolve("#project/roles"))};

export default {
  preset: "library",
  agents: { preferred: ["claude"] },
  environments: { src: { execution: { globals: "node", syntax: 24 } } },
  src: { roles: [index(), entrypoint()] },
  extensions: [{
    name: "generated-fixture",
    contributes: {
      "sync.targets": [{
        name: "generator",
        stage: "generate",
        load: async () => async ({ context }) => {
          await context.filesystem.write("src/modules/a/entry.ts", "export const a = 1;\n");
        },
      }],
    },
  }],
};
`,
        "src/entry.ts": "export const root = 1;\n",
        "src/modules/a/index.ts": "export const a = 1;\n",
      }),
    );

    const {
      status,
      output,
    } = runExecutable(project.root, ["engrenage", "sync"]);

    expect(status, output).toBe(0);

    expect(project.read(".claude/rules/project-map/src.md")).toContain(
      "└─ modules/  #modules/…  a*",
    );
  });

  test("drops a domain whose last file a generator removes from the structure later targets read", async () => {
    const domains: string[][] = [];

    const config = createSourceProject(
      {
        "src/modules/a/index.ts": "export const a = 1;\n",
        "src/modules/b/index.ts": "export const b = 1;\n",
      },
      [
        createGenerator(({ context }) => {
          return context.filesystem.remove("src/modules/b/index.ts");
        }),
        {
          name: "reader",
          stage: "write",
          load() {
            return toPromise(async (loaded: LoadedConfig) => {
              const { src } = await loaded.resolve("structure");

              domains.push(
                flatMap(src?.root.children ?? [], ({ children }) => {
                  return map(children, ({ name }) => name);
                }),
              );
            });
          },
        },
      ],
    );

    await runSync(config, { names: ["generator", "reader"] });

    expect(domains).toEqual([["a"]]);
  });

  describe("fill targets", () => {
    const skill = ".claude/skills/analysis/SKILL.md";

    function createSkillProject(done: SyncDone[]) {
      return createSourceProject(
        {
          [skill]: toolkitJoin(
            [
              "<!-- @reference @auaust/metalbrain/skills/analysis.md -->",
              "Stale fragment.",
              "<!-- @end -->",
              "",
            ],
            "\n",
          ),
        },
        [],
        done,
      );
    }

    test("fills the blocks of the named targets' files after them", async () => {
      const done: SyncDone[] = [];

      const config = createSkillProject(done);

      await settleChanges(config, {
        check: false,
        failures: await runSync(config, { names: ["agents"] }),
      });

      const fragment = readFileSync(
        fileURLToPath(
          import.meta.resolve("@auaust/metalbrain/skills/analysis.md"),
        ),
        "utf-8",
      );

      const content = readFileSync(join(config.context.root, skill), "utf-8");

      expect(content).not.toContain("Stale fragment.");
      expect(content).toContain(split(trim(fragment), "\n")[0]);

      const [{ targets }] = done;

      expect(indexOf(targets, "blocks")).toBeGreaterThan(
        indexOf(targets, "agents"),
      );
    });

    test("runs a named fill target once", async () => {
      const done: SyncDone[] = [];

      await runSync(createSkillProject(done), { names: ["blocks"] });

      expect(filter(done[0]?.targets, (name) => name === "blocks")).toEqual([
        "blocks",
      ]);
    });
  });
});
