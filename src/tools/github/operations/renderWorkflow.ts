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
import {
  filter,
  find,
  findIndex,
  flatMap,
  from,
  join,
  map as toolkitMap,
} from "@auaust/toolkit/array";

import { eslint, vitest } from "#constants";
import { resolveDataFile } from "#foundation/data";
import { testScript, workflowTemplates } from "#tools/github/constants";
import type { EntriesCheck, WorkflowSetName } from "#tools/github/types";
import type { Directory, File } from "#types";

const checkJob = "check";

const testJob = "test";

const eslintJob = "lint";

const buildJob = "build";

const minimumNodeStep = "Set up the minimum Node.js";

const entriesStep = "Import the published entries";

const checkCommand = "pnpm run ci:check";

const testCommand = `pnpm run ${testScript}`;

interface JobSplit {
  testShards: number;
  lintJob: boolean;
}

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

  const index = findIndex(map.items, (item) => {
    return isScalar(item.key) && item.key.value === before;
  });

  map.items.splice(index === -1 ? map.items.length : index, 0, pair);
}

function listJobSteps(job: YAMLMap, name: string): readonly YAMLMap[] {
  const steps = job.get("steps");

  if (!isSeq(steps)) {
    throw new Error(`The workflow template's job ${name} must list its steps`);
  }

  return toolkitMap(steps.items, (step) => {
    return readMap(step, `job ${name} step`);
  });
}

function listSteps(jobs: YAMLMap): readonly YAMLMap[] {
  return flatMap(jobs.items, ({ key, value }) => {
    const name = String(key);

    return listJobSteps(readMap(value, `job ${name}`), name);
  });
}

function dropJob(jobs: YAMLMap, name: string): void {
  jobs.delete(name);

  for (const { key, value } of jobs.items) {
    const needs = readMap(value, `job ${String(key)}`).get("needs");

    if (isSeq(needs)) {
      needs.items = filter(needs.items, (need) => {
        return !isScalar(need) || need.value !== name;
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

function shardTests(document: Document, jobs: YAMLMap, shards: number): void {
  const job = readMap(jobs.get(testJob), `job ${testJob}`);

  job.set("name", `Test (\${{ matrix.shard }}/${shards})`);

  insertBefore(document, job, "runs-on", {
    key: "strategy",
    value: {
      "fail-fast": false,
      "matrix": {
        shard: from({ length: shards }, (_, index) => index + 1),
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
}

function splitCheckJob(
  document: Document,
  jobs: YAMLMap,
  { testShards, lintJob }: JobSplit,
): void {
  // @debt names the gate steps by the vitest and eslint package names, holding only while `tools/vitest` and `tools/eslint` name their steps so
  const skipped: string[] = [];

  if (testShards > 1) {
    shardTests(document, jobs, testShards);
    skipped.push(vitest);
  } else {
    dropJob(jobs, testJob);
  }

  if (lintJob) {
    skipped.push(eslint);
  } else {
    dropJob(jobs, eslintJob);
  }

  setStepCommand(
    jobs,
    checkJob,
    checkCommand,
    join(
      [
        checkCommand,
        ...toolkitMap(skipped, (step) => {
          return `--skip=${step}`;
        }),
      ],
      " ",
    ),
  );
}

function getStep(steps: readonly YAMLMap[], name: string): YAMLMap {
  const found = find(steps, (step) => step.get("name") === name);

  if (found === undefined) {
    throw new Error(`The workflow template lacks the step "${name}"`);
  }

  return found;
}

function setEntriesCheck(
  jobs: YAMLMap,
  entriesCheck: EntriesCheck | undefined,
): void {
  const job = readMap(jobs.get(buildJob), `job ${buildJob}`);

  const steps = listJobSteps(job, buildJob);

  const setup = getStep(steps, minimumNodeStep);

  const check = getStep(steps, entriesStep);

  if (entriesCheck === undefined) {
    const list = job.get("steps");

    if (isSeq(list)) {
      list.items = filter(steps, (step) => {
        return step !== setup && step !== check;
      });
    }

    return;
  }

  setup.setIn(["with", "node-version"], entriesCheck.node);
  check.setIn(["env", "ENTRIES"], join(entriesCheck.entries, "\n"));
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
    entriesCheck,
    ...split
  }: JobSplit & {
    directory: Directory;
    entriesCheck?: EntriesCheck | undefined;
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

  splitCheckJob(document, jobs, split);
  setEntriesCheck(jobs, entriesCheck);

  if (directory !== ".") {
    relocate(document, listSteps(jobs), directory);
  }

  return `# Generated by \`engrenage sync workflows\` from the ${name} workflows. Edits are overwritten on the next sync.\n\n${document.toString({ lineWidth: 0 })}`;
}
