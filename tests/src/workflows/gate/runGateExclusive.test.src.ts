import { describe, expect, test } from "vitest";

import { filter, find, map } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createGateRepository } from "#tests/helpers/createGateRepository.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { runGate } from "#workflows/gate/operations/runGate.ts";
import type { GateMode } from "#workflows/gate/types";

const phaseGroups = new Set(["checks", "commands", "warnings"]);

async function createExclusiveRepository() {
  const repository = await createGateRepository();

  const { project } = repository;

  project.write(
    "engrenage.config.ts",
    `const passing = {
  async load() {
    return async () => ({ ok: true, output: "" });
  },
};

export default {
  environments: { src: { execution: { syntax: "2026-10" } } },
  src: { structure: { purpose: "The code." } },
  tooling: { structure: { purpose: "The config." } },
  agents: { gate: { commands: ["echo run >> .runs"] } },
  extensions: [
    {
      name: "gate-fixture",
      contributes: {
        "gate.steps": [
          { name: "alone", stage: "checks", audience: "agents", exclusive: true, ...passing, check: passing },
          { name: "beside", stage: "checks", audience: "agents", ...passing, check: passing },
          {
            name: "lone warning",
            stage: "warnings",
            audience: "agents",
            exclusive: true,
            async load() {
              return async () => ({ ok: false, output: "duplicate" });
            },
          },
        ],
      },
    },
  ],
};
`,
  );

  project.write("src/index.ts", "export const value: number = 2;\n");

  loadConfig.refresh(project.root);

  return repository;
}

function listStepMeasures(since: number): PerformanceEntry[] {
  return filter(performance.getEntriesByType("measure"), (entry) => {
    return entry.startTime >= since && split(entry.name, ":").length === 3;
  });
}

describe(
  "runGate exclusive steps",
  { timeout: measuredTimeout({ secondsAlone: 2.6 }) },
  () => {
    test.each<GateMode>(["all", "worktree"])(
      "runs an exclusive step under %s once the shared steps have settled, beside no other step",
      async (mode) => {
        const { project } = await createExclusiveRepository();

        const since = performance.now();

        await runGate(await loadConfig(project.root), { mode });

        const measures = listStepMeasures(since);

        const alone = find(measures, ({ name }) => {
          return name === "gate:checks alone:alone";
        });

        expect(alone).toBeDefined();

        const start = alone?.startTime ?? 0;
        const end = start + (alone?.duration ?? 0);

        const others = filter(measures, (entry) => entry !== alone);

        const shared = filter(others, ({ name }) => {
          return phaseGroups.has(split(name, ":")[1] ?? "");
        });

        expect(map(shared, ({ name }) => name)).toEqual(
          expect.arrayContaining([
            "gate:checks:beside",
            "gate:commands:echo run >> .runs",
          ]),
        );

        for (const entry of shared) {
          expect(entry.startTime + entry.duration).toBeLessThanOrEqual(start);
        }

        for (const entry of others) {
          expect(
            entry.startTime + entry.duration <= start || entry.startTime >= end,
          ).toBe(true);
        }
      },
    );

    test("reports an exclusive warnings step's failures as warnings", async () => {
      const { project } = await createExclusiveRepository();

      const {
        failures,
        warnings,
      } = await runGate(await loadConfig(project.root), { mode: "worktree" });

      expect(failures).toEqual([]);

      expect(warnings).toContainEqual({
        step: "lone warning",
        output: "duplicate",
      });
    });
  },
);
