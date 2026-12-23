import { countLoadWords } from "#metalbrain/instructions/utils/countLoadWords.ts";
import type { Load, LoadActivation } from "#metalbrain/instructions/types";

function describeActivation(activation: LoadActivation): string {
  switch (activation.kind) {
    case "start": {
      return "At start";
    }
    case "paths": {
      return `On ${activation.globs.join(", ")}`;
    }
    case "skill": {
      return `Running the ${activation.name} skill`;
    }
  }
}

function groupLoads(
  loads: readonly Load[],
  getKey: (load: Load) => string,
): readonly (readonly Load[])[] {
  return [...Map.groupBy(loads, getKey).values()];
}

function formatSource(loads: readonly Load[]): readonly string[] {
  const [first] = loads;

  if (first === undefined) {
    return [];
  }

  const { source, contributor = "project", generated } = first;

  const origin = generated ? `${contributor}, generated` : contributor;

  return [
    `  ${countLoadWords(loads)}  ${source}  (${origin})`,
    ...loads.map(({ section, words }) => {
      return `    ${words}  ${section.length === 0 ? "(before any heading)" : section.join(" › ")}`;
    }),
  ];
}

/**
 * Lines stating the words of `loads` by activation and need, then source with its
 * contributor, then section, closing on their totals, each text counted once.
 */
export function formatLoads(loads: readonly Load[]): readonly string[] {
  const always = loads.filter(({ need }) => need === "always");

  const standing = countLoadWords(always);

  const groups = groupLoads(loads, ({ activation, need }) => {
    return JSON.stringify([activation, need]);
  });

  return [
    ...groups.flatMap((group) => {
      const [first] = group;

      if (first === undefined) {
        return [];
      }

      const { activation, need } = first;

      return [
        `${describeActivation(activation)}, ${need === "always" ? "always read" : "read on a condition"}: ${countLoadWords(group)} words`,
        ...groupLoads(group, ({ source }) => source).flatMap(formatSource),
      ];
    }),
    `Total, each text counted once: ${standing} words always read, ${countLoadWords(loads) - standing} more on a condition`,
  ];
}
