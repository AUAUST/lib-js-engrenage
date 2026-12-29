import { isScalar, isSeq, type Document, type YAMLMap } from "yaml";

import { filter, from, join, map as toolkitMap } from "@auaust/toolkit/array";

import { eslint, vitest } from "#constants";
import { insertPairBefore } from "#foundation/yaml";
import { testScript } from "#tools/github/constants";
import { listJobSteps } from "#tools/github/utils/listJobSteps.ts";
import { readTemplateMap } from "#tools/github/utils/readTemplateMap.ts";
import type { JobSplit } from "#tools/github/types";

const checkJob = "check";

const testJob = "test";

const eslintJob = "lint";

const checkCommand = "pnpm run ci:check";

const testCommand = `pnpm run ${testScript}`;

function dropJob(jobs: YAMLMap, name: string): void {
  jobs.delete(name);

  for (const { key, value } of jobs.items) {
    const needs = readTemplateMap(value, `job ${String(key)}`).get("needs");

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
  const job = readTemplateMap(jobs.get(name), `job ${name}`);

  for (const step of listJobSteps(job, name)) {
    if (step.get("run") === command) {
      step.set("run", replacement);
    }
  }
}

function shardTests(document: Document, jobs: YAMLMap, shards: number): void {
  const job = readTemplateMap(jobs.get(testJob), `job ${testJob}`);

  job.set("name", `Test (\${{ matrix.shard }}/${shards})`);

  insertPairBefore(document, job, "runs-on", {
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

export function splitCheckJob(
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
