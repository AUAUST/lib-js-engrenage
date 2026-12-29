import { join, some } from "@auaust/toolkit/array";

import { isCanonicalReferenceLine, type CommitMessage } from "#tools/git";
import { commitSubjectLimit, commitTypes } from "#tools/git/constants";
import type { GateStepEntry } from "#project/gate";

const types: ReadonlySet<string> = new Set(commitTypes);

const typePattern = /^([a-z]+): \S/u;

const generatedSubjectPattern = /^(?:Merge |Revert "|(?:fixup|squash|amend)! )/u;

// @debt recognizes only the trailer and line Claude Code writes; another harness's attribution counts as body text, refused whatever `agents.attribution` says
const attributionPatterns = [/^co-authored-by:/iu, /\bgenerated with\b/iu];

function isAttribution(line: string) {
  return some(attributionPatterns, (pattern) => pattern.test(line));
}

function listSubjectFailures(subject: string): string[] {
  const type = typePattern.exec(subject)?.[1];

  if (type !== undefined && types.has(type)) {
    return [];
  }

  return [
    `Start the commit subject with \`<type>: \`, the type one of ${join(commitTypes, ", ")}.`,
  ];
}

function listBodyFailures(
  body: readonly string[],
  attribution: boolean | undefined,
): string[] {
  const failures: string[] = [];

  for (const line of body) {
    if (line === "" || isCanonicalReferenceLine(line)) {
      continue;
    }

    if (!isAttribution(line)) {
      failures.push(
        `Keep the commit body to Closes and Towards lines naming only issues, another repository by its full name or registered short name; remove: ${line}`,
      );
    } else if (attribution === false) {
      failures.push(
        `Remove the attribution line, since agents.attribution is false: ${line}`,
      );
    }
  }

  return failures;
}

// @debt the message checks are listed here instead of contributed by the domains owning their conventions, as gate steps are
// @debt the agents' checks apply the git rule's conventions whether or not the project installs that rule
/**
 * What the commit message breaks of the commit conventions, those on its type
 * and body applying to agents alone, generated subjects aside.
 */
export function listMessageFailures(
  { subject, body }: CommitMessage,
  {
    audience,
    attribution,
  }: {
    audience: GateStepEntry["audience"];
    /**
     * `false` refuses attribution lines, any other value accepts them.
     */
    attribution?: boolean | undefined;
  },
): string[] {
  const failures: string[] = [];

  const { length } = [...subject];

  if (length > commitSubjectLimit) {
    failures.push(
      `Shorten the commit subject to ${commitSubjectLimit} characters (it has ${length}): GitHub cuts a longer first line and moves the rest into the body.`,
    );
  }

  if (audience === "everyone" || generatedSubjectPattern.test(subject)) {
    return failures;
  }

  return [
    ...failures,
    ...listSubjectFailures(subject),
    ...listBodyFailures(body, attribution),
  ];
}
