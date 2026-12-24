import { integer, minValue, number, pipe, record, string } from "valibot";

import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import {
  instructionDirectories,
  mainRole,
  rulesDirectory,
  wordCapsFileName,
} from "#metalbrain/instructions/constants";
import { countLoadWords } from "#metalbrain/instructions/utils/countLoadWords.ts";
import { readInstructionPath } from "#metalbrain/instructions/utils/readInstructionPath.ts";
import type { Load, LoadPlan } from "#metalbrain/instructions/types";
import type { Workspace } from "#metalbrain/workspace";

const wordCapsSchema = record(string(), pipe(number(), integer(), minValue(0)));

type WordCaps = Record<string, number>;

const ruleLocations = [
  `${rulesDirectory}/`,
  `${instructionDirectories.rule}/`,
] as const;

function getRuleRole(source: string): string {
  const path = source.startsWith(rulesDirectory)
    ? source
    : (readInstructionPath(source) ?? source);

  const location = ruleLocations.find((start) => path.startsWith(start)) ?? "";

  return `rule:${path.slice(location.length).replace(/\.md$/, "")}`;
}

function countOwnWords(loads: readonly Load[]): number {
  return countLoadWords(
    loads.filter(({ need, contributor }) => {
      return need === "always" && contributor === undefined;
    }),
  );
}

// @debt the main session also loads every skill and agent description through its listings, which no role counts
function measureRoles(plan: LoadPlan): WordCaps {
  const starts = Map.groupBy(
    plan.filter(({ activation }) => activation.kind === "start"),
    ({ reader }) => reader,
  );

  const { session = [], ...agents } = Object.fromEntries(starts);

  const roles: WordCaps = { [mainRole]: countOwnWords(session) };

  for (const [agent, loads] of Object.entries(agents)) {
    roles[agent] = countOwnWords(loads);
  }

  const skills = Map.groupBy(plan, ({ activation }) => {
    return activation.kind === "skill" ? activation.name : undefined;
  });

  for (const [skill, loads] of skills) {
    if (skill !== undefined) {
      roles[`skill:${skill}`] = countOwnWords([...session, ...loads]);
    }
  }

  return roles;
}

function measureRules(plan: LoadPlan): WordCaps {
  const loads = plan.filter(
    ({ reader, activation, contributor, generated }) => {
      return (
        reader === "session" &&
        activation.kind === "paths" &&
        contributor === undefined &&
        !generated
      );
    },
  );

  const rules = Map.groupBy(loads, ({ source }) => getRuleRole(source));

  return Object.fromEntries(
    [...rules]
      .map(([role, held]) => {
        return [role, countOwnWords(held)] as const;
      })
      .filter(([, words]) => words > 0),
  );
}

function mergeLargest(measures: readonly WordCaps[]): WordCaps {
  const merged: WordCaps = {};

  for (const measure of measures) {
    for (const [role, words] of Object.entries(measure)) {
      merged[role] = Math.max(words, merged[role] ?? 0);
    }
  }

  return merged;
}

function sortRoles(roles: WordCaps): WordCaps {
  return Object.fromEntries(
    Object.entries(roles).toSorted(([a], [b]) => {
      return a.localeCompare(b);
    }),
  );
}

/**
 * Caps, in the workspace's state, the project's own words each role always loads
 * by the given plans and those of each handwritten rule with `paths`: seeds and
 * lowers caps, drops gone keys, and returns each role over its cap or without one.
 */
export async function settleWordCaps(
  { filesystem, stateDirectory }: Workspace,
  plans: readonly LoadPlan[],
): Promise<string[]> {
  const wordCapsFile = `${stateDirectory}/${wordCapsFileName}`;

  const rules = mergeLargest(plans.map(measureRules));

  const measured = { ...mergeLargest(plans.map(measureRoles)), ...rules };

  const content = await filesystem.read(wordCapsFile);

  if (content == null) {
    await filesystem.write(
      wordCapsFile,
      `${JSON.stringify(sortRoles(measured), null, 2)}\n`,
    );

    return [];
  }

  const recorded: WordCaps = validate(
    wordCapsSchema,
    parseJson(content, wordCapsFile),
    wordCapsFile,
  );

  const caps: WordCaps = { ...rules, ...recorded };

  const settled: WordCaps = {};

  const violations: string[] = [];

  for (const [role, words] of Object.entries(measured)) {
    const cap = caps[role];

    if (cap === undefined) {
      violations.push(
        `${role}: ${words} words, no word cap; once the user approved the role, record it as "${role}": ${words}`,
      );

      continue;
    }

    if (words > cap) {
      violations.push(
        `${role}: ${words} words, ${words - cap} over its word cap of ${cap}; cut as many, or raise the cap once you can name the case every shorter draft gets wrong and why nothing it loads can be generalised or cut instead`,
      );
    }

    settled[role] = Math.min(words, cap);
  }

  const next = `${JSON.stringify(sortRoles(settled), null, 2)}\n`;

  if (violations.length === 0 && next !== content) {
    await filesystem.write(wordCapsFile, next);
  }

  return violations;
}
