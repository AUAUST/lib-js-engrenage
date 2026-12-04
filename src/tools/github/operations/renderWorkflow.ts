import { readFile } from "node:fs/promises";

import {
  isMap,
  isScalar,
  isSeq,
  parseDocument,
  type Document,
  type YAMLMap,
} from "yaml";

import { isString } from "@auaust/toolkit";

import { vitest } from "#constants";
import { resolveDataFile } from "#foundation/data/index.ts";
import { testScript, workflowTemplates } from "#tools/github/constants.ts";
import type { WorkflowSetName } from "#tools/github/types/WorkflowSetName.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

const checkJob = "check";

const testJob = "test";

const checkCommand = "pnpm run ci:check";

const testCommand = `pnpm run ${testScript}`;

function readMap(node: unknown, location: string): YAMLMap {
  if (!isMap(node)) {
    throw new Error(`The workflow template's ${location} must be a mapping`);
  }

  return node;
}

function insertBefore(
  document: Document,
  map: YAMLMap,
  before: string,
  { key, value, spaced }: { key: string; value: unknown; spaced: boolean },
): void {
  const pair = document.createPair(key, value);

  if (isScalar(pair.key)) {
    pair.key.spaceBefore = spaced;
  }

  const index = map.items.findIndex((item) => {
    return isScalar(item.key) && item.key.value === before;
  });

  map.items.splice(index === -1 ? map.items.length : index, 0, pair);
}

function listJobSteps(job: YAMLMap, name: string): readonly YAMLMap[] {
  const steps = job.get("steps");

  if (!isSeq(steps)) {
    throw new Error(`The workflow template's job ${name} must list its steps`);
  }

  return steps.items.map((step) => {
    return readMap(step, `job ${name} step`);
  });
}

function listSteps(jobs: YAMLMap): readonly YAMLMap[] {
  return jobs.items.flatMap(({ key, value }) => {
    const name = String(key);

    return listJobSteps(readMap(value, `job ${name}`), name);
  });
}

function dropTestJob(jobs: YAMLMap): void {
  jobs.delete(testJob);

  for (const { key, value } of jobs.items) {
    const needs = readMap(value, `job ${String(key)}`).get("needs");

    if (isSeq(needs)) {
      needs.items = needs.items.filter((need) => {
        return !isScalar(need) || need.value !== testJob;
      });
    }
  }
}

function setStepCommand(
  jobs: YAMLMap,
  name: string,
  command: string,
  replacement: string,
): void {
  const job = readMap(jobs.get(name), `job ${name}`);

  for (const step of listJobSteps(job, name)) {
    if (step.get("run") === command) {
      step.set("run", replacement);
    }
  }
}

function placeTests(document: Document, jobs: YAMLMap, shards: number): void {
  if (!jobs.has(testJob)) {
    return;
  }

  if (shards === 1) {
    return void dropTestJob(jobs);
  }

  const job = readMap(jobs.get(testJob), `job ${testJob}`);

  job.set("name", `Test (\${{ matrix.shard }}/${shards})`);

  insertBefore(document, job, "runs-on", {
    key: "strategy",
    value: {
      "fail-fast": false,
      "matrix": {
        shard: Array.from({ length: shards }, (_, index) => index + 1),
      },
    },
    spaced: true,
  });

  setStepCommand(
    jobs,
    testJob,
    testCommand,
    `${testCommand} --shard=\${{ matrix.shard }}/\${{ strategy.job-total }}`,
  );

  // @debt names the test gate step by the vitest package name, holding only while `tools/vitest` names its step so
  setStepCommand(
    jobs,
    checkJob,
    checkCommand,
    `${checkCommand} --skip=${vitest}`,
  );
}

// @debt the pnpm lockfile name repeats `tools/pnpm`'s `pnpm-lock.yaml` resource instead of reading its location
function relocate(
  document: Document,
  steps: readonly YAMLMap[],
  directory: Directory,
): void {
  insertBefore(document, readMap(document.contents, "root"), "jobs", {
    key: "defaults",
    value: {
      run: { "working-directory": directory },
    },
    spaced: true,
  });

  for (const step of steps) {
    const options = step.get("with");

    if (!isMap(options)) {
      continue;
    }

    const nodeVersionFile = options.get("node-version-file");

    if (isString(nodeVersionFile)) {
      options.set("node-version-file", `${directory}/${nodeVersionFile}`);
    }

    if (options.get("cache") === "pnpm") {
      options.set("cache-dependency-path", `${directory}/pnpm-lock.yaml`);
    }

    if (options.has("publish-script")) {
      insertBefore(document, options, "publish-script", {
        key: "cwd",
        value: directory,
        spaced: false,
      });
    }
  }
}

export async function renderWorkflow(
  name: WorkflowSetName,
  file: File,
  {
    directory,
    testShards,
  }: {
    directory: Directory;
    testShards: number;
  },
): Promise<string> {
  const template = resolveDataFile(`${workflowTemplates}/${name}/${file}`);

  const document = parseDocument(await readFile(template, "utf-8"));

  if (document.errors.length > 0) {
    throw new Error(`Cannot read the ${name} workflow template ${file}`, {
      cause: document.errors[0],
    });
  }

  const jobs = readMap(document.get("jobs"), "jobs");

  placeTests(document, jobs, testShards);

  if (directory !== ".") {
    relocate(document, listSteps(jobs), directory);
  }

  return `# Generated by \`engrenage sync workflows\` from the ${name} workflows. Edits are overwritten on the next sync.\n\n${document.toString({ lineWidth: 0 })}`;
}
