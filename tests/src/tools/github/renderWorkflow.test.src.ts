import { spawnSync } from "node:child_process";

import { describe, expect, test } from "vitest";
import { parse } from "yaml";

import {
  filter,
  find,
  flatMap,
  indexOf,
  last,
  map,
} from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";
import { includes } from "@auaust/toolkit/string";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { renderWorkflow } from "#tools/github/operations/renderWorkflow.ts";
import type { EntriesCheck } from "#tools/github/types";

interface WorkflowStep {
  name?: string;
  run?: string;
  uses?: string;
  with?: Record<string, unknown>;
  env?: Record<string, string>;
}

interface WorkflowJob {
  name: string;
  needs?: readonly string[];
  strategy?: {
    "fail-fast": boolean;
    "matrix": { shard: readonly number[] };
  };
  steps: readonly WorkflowStep[];
}

interface Workflow {
  defaults?: { run: { "working-directory": string } };
  jobs: Record<string, WorkflowJob>;
}

async function render(
  file: string,
  options: {
    directory?: string;
    testShards?: number;
    lintJob?: boolean;
    entriesCheck?: EntriesCheck;
  } = {},
): Promise<Workflow> {
  const content = await renderWorkflow("library", file, {
    directory: options.directory ?? ".",
    testShards: options.testShards ?? 1,
    lintJob: options.lintJob ?? false,
    entriesCheck: options.entriesCheck,
  });

  return parse(content) as Workflow;
}

function listTokenSteps(workflow: Workflow): readonly string[] {
  return flatMap(values(workflow.jobs), ({ steps }) => {
    return map(
      filter(steps, (step) => {
        return step.env?.NODE_AUTH_TOKEN !== undefined;
      }),
      (step) => {
        return step.name ?? "";
      },
    );
  });
}

describe("renderWorkflow", () => {
  test.each([
    ["ci.yml", ["Install dependencies"]],
    [
      "publish.yml",
      ["Install dependencies", "Create Release Pull Request or Publish to npm"],
    ],
  ])(
    "gives the read-only token only to the steps of %s reading the registry",
    async (file, steps) => {
      const workflow = await render(file);

      expect(new Set(listTokenSteps(workflow))).toEqual(new Set(steps));
    },
  );

  test("releases only after every check job, with the build job's output", async () => {
    const { jobs } = await render("publish.yml", { directory: "packages/app" });

    expect(jobs.release?.needs).toEqual(["check", "build"]);

    const artifacts = flatMap(values(jobs), ({ steps }) => {
      return map(
        filter(steps, (step) => {
          return includes(step.uses, "-artifact@") === true;
        }),
        (step) => {
          return step.with?.name;
        },
      );
    });

    expect(artifacts).toEqual(["build-output", "build-output"]);
  });

  test("splits the tests into the configured shards, each run to completion", async () => {
    const { jobs } = await render("ci.yml", { testShards: 3 });

    expect(jobs.test?.strategy).toEqual({
      "fail-fast": false,
      "matrix": { shard: [1, 2, 3] },
    });

    expect(last(jobs.test?.steps)?.run).toBe(
      "pnpm run ci:test --shard=${{ matrix.shard }}/${{ strategy.job-total }}",
    );

    expect(last(jobs.check?.steps)?.run).toBe(
      "pnpm run ci:check --skip=vitest",
    );
  });

  test("leaves the tests and ESLint to the full gate by default", async () => {
    const { jobs } = await render("publish.yml");

    expect(jobs.test).toBeUndefined();
    expect(jobs.lint).toBeUndefined();
    expect(last(jobs.check?.steps)?.run).toBe("pnpm run ci:check");

    const sharded = await render("publish.yml", { testShards: 2 });

    expect(sharded.jobs.release?.needs).toEqual(["check", "test", "build"]);
  });

  test.each([
    [1, "--skip=eslint", ["check", "lint", "build"]],
    [2, "--skip=vitest --skip=eslint", ["check", "lint", "test", "build"]],
  ])(
    "moves ESLint out of the check job into one the release awaits, with %i test shards",
    async (testShards, skips, needs) => {
      const { jobs } = await render("publish.yml", {
        testShards,
        lintJob: true,
      });

      expect(last(jobs.lint?.steps)?.run).toBe("pnpm run ci:lint");
      expect(last(jobs.check?.steps)?.run).toBe(`pnpm run ci:check ${skips}`);
      expect(jobs.release?.needs).toEqual(needs);
    },
  );

  test.each(["ci.yml", "publish.yml"])(
    "imports each published entry after the build of %s, on the minimum Node, failing on those it names",
    async (file) => {
      const { jobs } = await render(file, {
        entriesCheck: { node: "22.0.0", entries: ["lib", "lib/broken"] },
      });

      const steps = jobs.build?.steps ?? [];

      const names = map(steps, (step) => step.name);

      const setup = indexOf(names, "Set up the minimum Node.js");

      expect(names[setup - 1]).toBe("Build");
      expect(steps[setup]?.with?.["node-version"]).toBe("22.0.0");

      const check = steps[setup + 1];

      const project = createTemporaryProject({
        "package.json": JSON.stringify({
          name: "lib",
          type: "module",
          exports: { ".": "./index.js", "./broken": "./broken.js" },
        }),
        "index.js": "export {};\n",
        "broken.js": 'import "./missing.js";\n',
      });

      const {
        status,
        stdout,
      } = spawnSync("bash", ["-e", "-c", check?.run ?? ""], {
        cwd: project.root,
        encoding: "utf-8",
        env: { ...process.env, ...check?.env },
      });

      expect(status).toBe(1);

      expect(stdout).toBe(
        `::error::Cannot import lib/broken on Node ${process.version}\n`,
      );
    },
  );

  test("leaves the entries unchecked without a lower minimum Node", async () => {
    const { jobs } = await render("ci.yml");

    expect(last(jobs.build?.steps)?.name).toBe("Build");
  });

  test("relocates a nested project's commands and files", async () => {
    const workflow = await render("publish.yml", {
      directory: "packages/app",
    });

    expect(workflow.defaults?.run["working-directory"]).toBe("packages/app");

    const setup = find(workflow.jobs.release?.steps, (step) => {
      return step.name === "Set up Node.js";
    });

    expect(setup?.with).toMatchObject({
      "node-version-file": "packages/app/package.json",
      "cache-dependency-path": "packages/app/pnpm-lock.yaml",
    });
  });
});
