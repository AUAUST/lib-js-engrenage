import { describe, expect, test } from "vitest";

import { filter, find, findLast, indexOf, map } from "@auaust/toolkit/array";
import { awaitAll, toPromise } from "@auaust/toolkit/async";
import { includes, split, startsWith, trim } from "@auaust/toolkit/string";

import { declareSection } from "#foundation/options";
import {
  createProjectConfig,
  type ConfigResolver,
  type Extension,
} from "#project/config";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import {
  discoverDeclaredEnvironment,
  getOptionsKey,
  listEnvironmentEntries,
  listLanguageFiles,
  readEnvironment,
  readEnvironmentLanguages,
} from "#project/environments";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createDiscoveredSection } from "#tests/helpers/createDiscoveredSection.ts";
import { createLiquid } from "#tests/helpers/createLiquid.ts";
import { createOptionsSection } from "#tests/helpers/createOptionsSection.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";
import { resolveScope } from "#tools/eslint/operations/resolveScope.ts";
import { resolveScopeSources } from "#tools/eslint/operations/resolveScopeSources.ts";
import { syncAgents } from "#tools/metalbrain/integration";

const liquidModule = new URL(
  "../../../helpers/createLiquid.ts",
  import.meta.url,
).href;

function createWorkers(
  level: "described" | "enforced",
  defaults: readonly string[] = ["workers"],
): Extension {
  const workersSection = declareSection({
    async resolve(_input, config: ConfigResolver) {
      const {
        dirs,
        active,
      } = await discoverDeclaredEnvironment(config, "workers");

      return {
        active,
        dirs,
        globs: map(dirs, (dir) => `${dir}/**/*.ts`),
        generated: ["**/*.gen.ts"],
      };
    },
  });

  return {
    name: "fixture/workers",
    owns: {
      keys: {
        "workers": {
          load() {
            return toPromise(workersSection);
          },
        },
        "workers.options": {
          input: "workers",
          load() {
            return toPromise(createOptionsSection(defaults));
          },
        },
      },
    },
    contributes: {
      namespaceKinds: [
        {
          name: "workers",
          level,
          structure: "domains",
          code: "private",
        },
      ],
      environmentPresets: [
        {
          name: "workers",
        },
      ],
      environments: [
        {
          name: "workers",
          title: "the workers",
        },
      ],
    },
  };
}

function createWorkersConfig(
  extension: Extension,
  input: Readonly<Record<string, unknown>> = {},
) {
  const project = createTemporaryProject({
    "package.json": '{ "name": "project", "type": "module" }',
    "src/index.ts": "",
    "workers/queue/index.ts": "",
    "workers/queue/client.gen.ts": "",
    "spec/a.ts": "",
  });

  return createProjectConfig({
    root: project.root,
    raw: withSourceRuntime({ extensions: [extension], ...input }),
    configFile: undefined,
  });
}

function createConfig(
  input: Readonly<Record<string, unknown>>,
  files: Readonly<Record<string, string>>,
  owns?: readonly string[],
) {
  const project = createTemporaryProject({
    "package.json": '{ "name": "project", "type": "module", "repository": "github:o/project" }',
    ...files,
  });

  const reporter = createTestReporter();

  const config = createProjectConfig({
    root: project.root,
    raw: withSourceRuntime({
      extensions: [createLiquid(owns)],
      ...input,
    }),
    configFile: undefined,
    reporter,
  });

  return {
    project,
    config,
    reporter,
  };
}

describe("environment languages", () => {
  test("follow the environment's options over the kind's defaults, in globs and lint scopes", async () => {
    const { config } = createConfig(
      {
        src: { languages: ["typescript"] },
      },
      {
        "src/index.ts": "",
        "src/a.tsx": "",
      },
    );

    const [
      source,
      scopes,
    ] = await awaitAll([config.resolve("src"), resolveScopeSources(config)]);

    expect(source.globs).toEqual(["src/**/*.ts"]);

    expect(
      filter(resolveScope(scopes, ["files.code"]), (glob) => {
        return includes(glob, "tsx");
      }),
    ).toEqual([]);
  });

  test("resolve a file to a language an extension registers through batiment and an environment selects", async () => {
    const { config } = createConfig(
      {
        extensions: [
          {
            name: "fixture/x",
            batiment: {
              name: "fixture/x",
              contributes: {
                languages: [{ name: "x", extensions: [".x"] }],
              },
            },
          } satisfies Extension,
        ],
        src: { languages: ["typescript", "x"] },
      },
      {
        "src/index.ts": "",
        "src/a.x": "",
      },
    );

    const context = await config.resolve("structure.context");

    const [{ languages }, selected, source] = await awaitAll([
      context.discover(),
      readEnvironmentLanguages(config, "src"),
      config.resolve("src"),
    ]);

    expect(languages.languageOf("src/a.x")?.name).toBe("x");

    expect(map(selected, ({ name }) => name)).toEqual(["typescript", "x"]);

    expect(source.globs).toEqual(["src/**/*.ts", "src/**/*.x"]);
  });

  test("fail on an option naming a language no extension contributes", async () => {
    const { config } = createConfig(
      {
        src: { languages: ["vue"] },
      },
      {
        "src/index.ts": "",
      },
    );

    await expect(config.resolve("src")).rejects.toThrow(
      "The src environment selects the language vue, which no registered extension contributes",
    );
  });
});

describe("contributed environments", () => {
  test("get a matrix row, a column no other environment imports and their own project map", async () => {
    const project = hostMetalbrain(
      createTemporaryProject({
        "package.json": '{ "name": "project", "type": "module", "repository": "github:o/project" }',
        "engrenage.config.ts": `import { createLiquid } from ${JSON.stringify(liquidModule)};

export default {
  extensions: [createLiquid()],
  agents: { preferred: ["claude"] },
  environments: { src: { execution: { syntax: "2026-10" } } },
};
`,
        "src/feature/index.ts": "",
        "tests/feature.test.ts": "",
        "liquid/page.liquid": "",
      }),
    );

    const reporter = createTestReporter();

    const config = await loadConfig(project.root, { reporter });

    await syncAgents(config);

    await config.context.filesystem.flush();

    const lines = split(project.read(".claude/rules/project-map.md"), "\n");

    function cells(prefix: string): readonly string[] {
      return (
        map(
          split(
            findLast(lines, (line) => {
              return startsWith(line, prefix);
            }),
            "|",
          ),
          (cell) => {
            return trim(cell);
          },
        ) ?? []
      );
    }

    const column = indexOf(cells("| from / to |"), "liquid");

    expect(column).toBeGreaterThan(0);

    expect(cells("| `liquid` |")).toContain(
      "`.claude/rules/project-map/liquid.md`",
    );

    for (const environment of ["src", "tests"]) {
      expect(cells(`| \`${environment}\` |`)[column]).toBe("never");
    }

    expect(project.read(".claude/rules/project-map/liquid.md")).toContain(
      "# Project map: liquid",
    );

    expect(reporter.warnings).toContainEqual(
      expect.stringContaining("No GitHub snapshot"),
    );
  });

  test("keep the directories another environment owns out of their defaults", async () => {
    const { config } = createConfig({}, { "tests/a.test.ts": "" }, ["tests"]);

    expect(await readEnvironment(config, "tests")).toMatchObject({
      active: false,
      dirs: [],
    });
  });

  test.each([
    [
      {
        liquid: { dirs: ["tests"] },
      },
      false,
    ],
    [
      {
        liquid: { dirs: ["tests"] },
        tests: { dirs: ["tests"] },
      },
      true,
    ],
    [
      {
        tests: { dirs: ["tests"] },
      },
      true,
    ],
  ])(
    "leave explicit directories claimed by %j: tests active is %s",
    async (input, active) => {
      const { config } = createConfig(input, { "tests/a.test.ts": "" });

      expect((await readEnvironment(config, "tests")).active).toBe(active);
    },
  );

  test("get aliases, entities, files and lint scopes when enforced", async () => {
    const config = createWorkersConfig(createWorkers("enforced"));

    const [aliases, entities, files, scopes] = await awaitAll([
      config.resolve("aliases"),
      config.resolve("entities"),
      config.resolve("files"),
      resolveScopeSources(config),
    ]);

    expect(map(aliases.global, ({ key }) => key)).toContain("#workers/*");

    expect(entities.entityOf("workers/queue/index.ts")?.namespace).toBe(
      "workers",
    );

    expect(files.generated).toContain("workers/**/*.gen.ts");

    expect(resolveScope(scopes, ["files.workers"])).toEqual([
      "workers/**/*.ts",
    ]);

    expect(resolveScope(scopes, ["files.code.private"])).toContain(
      "workers/**/*.ts",
    );
  });

  test("select no language when their preset and options name none", async () => {
    const config = createWorkersConfig(createWorkers("enforced"));

    expect(
      listLanguageFiles(await readEnvironmentLanguages(config, "workers")),
    ).toEqual([]);
  });

  test("get no alias when described", async () => {
    const config = createWorkersConfig(createWorkers("described"));

    const { global } = await config.resolve("aliases");

    expect(map(global, ({ key }) => key)).not.toContain("#workers/*");
  });

  test("leave out the directories another environment appends", async () => {
    const config = createWorkersConfig(
      createWorkers("enforced", ["workers", "spec"]),
      {
        tests: {
          dirs: { append: ["spec"] },
        },
      },
    );

    expect((await readEnvironment(config, "workers")).dirs).toEqual([
      "workers",
    ]);
  });

  test("register under their own config key, tuning the preset the record names", async () => {
    const site: Extension = {
      name: "fixture/site",
      owns: {
        keys: {
          "site": {
            load() {
              return toPromise(createDiscoveredSection("site"));
            },
          },
          "site.options": {
            input: "site",
            load() {
              return toPromise(createOptionsSection(["liquid"]));
            },
          },
        },
      },
      contributes: {
        namespaceKinds: [
          {
            name: "site",
            level: "enforced",
            structure: "domains",
          },
        ],
        environments: [
          {
            name: "site",
            title: "the site",
          },
        ],
      },
    };

    const config = createWorkersConfig(site, {
      site: {
        dirs: ["web"],
      },
      environments: {
        site: { preset: "src" },
      },
    });

    const context = await config.resolve("structure.context");

    const { environments } = await context.discover();

    expect(
      find(environments.registered, ({ registration }) => {
        return registration.name === "site";
      }),
    ).toMatchObject({
      preset: { name: "src" },
      languages: [{ name: "typescript" }],
      dirs: ["web"],
    });

    const { kind } = await discoverDeclaredEnvironment(config, "site");

    expect(kind).toMatchObject({
      name: "site",
      level: "enforced",
      structure: "domains",
    });

    const environmentEntries = await listEnvironmentEntries(config);

    const listed = find(environmentEntries, ({ entry }) => {
      return entry.name === "site";
    });

    expect(listed === undefined ? undefined : getOptionsKey(listed)).toBe(
      "site.options",
    );

    const claims = await config.resolve("environments.claims");

    expect(claims.site?.dirs).toEqual(["web"]);
  });

  test("fail on a preset two extensions contribute", () => {
    expect(() => {
      return createWorkersConfig({
        name: "fixture/twin",
        contributes: {
          environmentPresets: [{ name: "src" }],
        },
      });
    }).toThrow(
      'Slot "environmentPresets" has two entries named "src", from project/environments and fixture/twin',
    );
  });

  test("fail on a registration naming a preset no extension contributes", async () => {
    const config = createWorkersConfig(createWorkers("enforced"), {
      environments: {
        edge: { preset: "nope", dirs: ["workers"] },
      },
    });

    const context = await config.resolve("structure.context");

    await expect(context.discover()).rejects.toThrow(
      'The environment edge names the environment preset "nope", which no active extension contributes',
    );
  });
});

describe("registered environments", () => {
  test("default to one registration per built-in on its resolved directories and tooling's root files", async () => {
    const config = createWorkersConfig(createWorkers("enforced"));

    const registrations = await config.resolve("environments");

    expect(find(registrations, ({ name }) => name === "src")).toEqual({
      name: "src",
      preset: "src",
      execution: { syntax: "2026-10" },
      dirs: ["src"],
      files: [],
    });

    expect(find(registrations, ({ name }) => name === "tooling")).toEqual({
      name: "tooling",
      preset: "tooling",
      dirs: ["tooling"],
      files: ["*.config.ts", ".*.ts", ".config/*.ts"],
    });
  });

  test("place a new environment on a workspace's directory, its languages tuned", async () => {
    const config = createWorkersConfig(createWorkers("enforced"), {
      environments: {
        edge: {
          preset: "src",
          languages: ["typescript"],
          dirs: ["extensions/edge/src"],
        },
      },
    });

    expect(
      listLanguageFiles(await readEnvironmentLanguages(config, "edge")),
    ).toEqual(["**/*.ts"]);
  });
});
