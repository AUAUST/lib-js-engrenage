import { resolve } from "node:path";

import { getRunContext } from "@auaust/extendo";
import { dataEntry, lineEntry } from "@auaust/extendo/reports";
import { fromEntries } from "@auaust/toolkit/object";

import { createGlobMatcher, relativeWithin } from "#foundation/filesystem";
import { formatLoads, type LoadPlan } from "#metalbrain/instructions";
import { loadRunConfig } from "#tools/extendo";
import { loadLoadPlans } from "#tools/metalbrain";
import type { File } from "#types";

function selectLoads(
  plan: LoadPlan,
  {
    agent,
    skill,
    file,
  }: {
    agent: string | undefined;
    skill: string | undefined;
    file: File | undefined;
  },
): LoadPlan {
  const reader = agent === undefined ? "session" : `agent:${agent}`;

  const loads = plan.filter((load) => load.reader === reader);

  if (loads.length === 0) {
    throw new Error(
      agent === undefined
        ? "The session loads no instructions"
        : `No agent "${agent}" is installed`,
    );
  }

  const selected = loads.filter(({ activation }) => {
    if (activation.kind === "paths") {
      return file !== undefined && createGlobMatcher(activation.globs)(file);
    }

    return activation.kind === "start" || activation.name === skill;
  });

  if (
    skill !== undefined &&
    !selected.some(({ activation }) => activation.kind === "skill")
  ) {
    throw new Error(`No skill "${skill}" is installed`);
  }

  return selected;
}

export default async function ({
  agent,
  skill,
  path,
}: {
  agent?: string | undefined;
  skill?: string | undefined;
  path?: string | undefined;
}): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const plans = await loadLoadPlans(config);

  if (plans.size === 0) {
    throw new Error(
      "No runtime of agents.preferred states the instructions it loads",
    );
  }

  const file = path === undefined
    ? undefined
    : relativeWithin(config.context.root, resolve(path));

  const selected = [...plans].map(([runtime, plan]) => {
    return [
      runtime,
      selectLoads(plan, {
        agent,
        skill,
        file,
      }),
    ] as const;
  });

  reporter.log(
    dataEntry(
      fromEntries(selected),
      selected.flatMap(([runtime, loads]) => {
        return [runtime, ...formatLoads(loads)].map((line) => lineEntry(line));
      }),
    ),
  );
}
