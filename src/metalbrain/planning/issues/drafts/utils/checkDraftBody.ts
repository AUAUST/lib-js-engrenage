import { assemble } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import {
  checkBlockersField,
  checkEntrySections,
  checkIssueAudience,
  checkIssueContract,
  listOpenSections,
  measureIssueWrite,
  parseIssueBody,
  type ContractMeaning,
  type ContractNames,
  type IssueAudience,
  type IssueContract,
  type IssueFinding,
} from "#metalbrain/planning/issues/contract";
import { issueContracts } from "#metalbrain/planning/issues/contract/constants";
import { formatWordCapFinding } from "#metalbrain/records";
import type { WordCaps } from "#metalbrain/facts";

export function checkDraftBody(
  body: string,
  meaning: ContractMeaning | undefined,
  blockers: readonly string[],
  contractNames: ContractNames,
  wordCaps: WordCaps,
  {
    subIssues,
    complete,
    audience,
  }: {
    subIssues: number;
    complete: boolean;
    audience?: IssueAudience | undefined;
  },
): IssueFinding[] {
  const contract:
    | IssueContract
    | undefined = meaning === undefined ? undefined : issueContracts[meaning];

  const generated = contract?.generated ?? {};

  const parsed = parseIssueBody(body);
  const { sections } = parsed;
  const names = new Set(sections.map(({ name }) => name));

  return assemble(
    checkIssueContract(body, meaning, contractNames, {
      subIssues,
      complete,
      draft: true,
    }),
    audience !== undefined &&
      checkIssueAudience(meaning, parsed, subIssues, audience, contractNames),
    checkBlockersField(listOpenSections(parsed), blockers, contractNames),
    meaning !== undefined && checkEntrySections(parsed),
    measureIssueWrite("This issue", "body", body, wordCaps).map(
      (finding): IssueFinding => {
        return {
          rule: "word-cap",
          message: formatWordCapFinding(finding),
          severity: wordCaps.mode === "warn" ? "warning" : undefined,
        };
      },
    ),
    sections
      .filter(({ content }) => content === "")
      .map(({ name }) => {
        return {
          rule: "empty-section",
          message: `**${name}** is empty: fill it or remove it.`,
        };
      }),
    entries(generated)
      .filter(([name]) => names.has(name))
      .map(([name, source]) => {
        return {
          rule: "generated-section",
          message: `**${name}** is generated at publish from ${source}: remove it from the body.`,
        };
      }),
    (contract?.logs ?? [])
      .filter((name) => names.has(name))
      .map((name) => {
        return {
          rule: "log-section",
          message: `**${name}** is a planning log, which publish keeps in a comment on the issue: remove it from the body.`,
        };
      }),
  );
}
