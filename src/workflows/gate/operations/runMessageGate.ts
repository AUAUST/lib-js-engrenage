import { writeFile } from "node:fs/promises";

import { join, map, some } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";
import type { ResolvedAgents } from "@auaust/metalbrain/runtimes";

import { readTextFile } from "#foundation/filesystem";
import { describeThrown } from "#foundation/thrown";
import {
  canonicalizeCommitReferences,
  isCanonicalReferenceLine,
  readCommitMessage,
  type CommitMessage,
} from "#tools/git";
import { commitSubjectLimit, commitTypes } from "#tools/git/constants";
import { createReferenceContext } from "#tools/github";
import { findDisclosure } from "#tools/metalbrain";
import { checkHandover } from "#workflows/gate/operations/checkHandover.ts";
import { listRelatedRecords } from "#workflows/gate/operations/listRelatedRecords.ts";
import type { ReferenceContext } from "#foundation/references";
import type { LoadedConfig } from "#project/config";
import type { GateStepEntry } from "#project/gate";
import type { File } from "#types";
import type {
  GateEntry,
  GateReport,
  MessageGateReport,
} from "#workflows/gate/types";

const step = "commit message";

const relatedStep = "related records";

const types: ReadonlySet<string> = new Set(commitTypes);

const typePattern = /^([a-z]+): \S/u;

const generatedSubjectPattern = /^(?:Merge |Revert "|(?:fixup|squash|amend)! )/u;

const unknownContext: ReferenceContext = {
  repository: () => toPromise(undefined),
  registry: () => toPromise(new Map()),
};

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
function listFailures(
  { subject, body }: CommitMessage,
  { audience, attribution }: MessageGateOptions,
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

interface MessageGateOptions {
  readonly audience: GateStepEntry["audience"];
  /**
   * `agents.attribution`: `false` refuses attribution lines, any other
   * value accepts them.
   */
  readonly attribution?: ResolvedAgents["attribution"];
  /**
   * The project's loaded config; without it, the disclosure, handover and related
   * record checks are skipped, and no short name resolves.
   */
  readonly config?: LoadedConfig;
}

async function listDisclosures(
  { subject, body }: CommitMessage,
  config: LoadedConfig | undefined,
): Promise<GateEntry[]> {
  const refusal = (
    config &&
    (await findDisclosure(
      config,
      "The commit message",
      join([subject, ...body], "\n"),
    ))
  );

  return refusal === undefined ? [] : [{ step, output: refusal }];
}

async function listWarnings(
  message: CommitMessage,
  config: LoadedConfig | undefined,
): Promise<GateEntry[]> {
  if (config === undefined) {
    return [];
  }

  try {
    const lines = await listRelatedRecords(config, message);

    return lines.length === 0
      ? []
      : [{ step: relatedStep, output: join(lines, "\n") }];
  } catch (error) {
    return [
      {
        step: relatedStep,
        output: `Cannot list the related records: ${describeThrown(error)}`,
      },
    ];
  }
}

export async function runMessageGate(
  file: File,
  options: MessageGateOptions,
): Promise<MessageGateReport> {
  const message = await readTextFile(file);

  if (message === undefined) {
    return {
      failures: [{ step, output: `Cannot read the commit message: ${file}` }],
      warnings: [],
      rewritten: false,
    };
  }

  const { audience, config } = options;

  const canonical = await canonicalizeCommitReferences(
    message,
    config === undefined ? unknownContext : createReferenceContext(config),
  );

  if (canonical !== undefined) {
    await writeFile(file, canonical);
  }

  const commit = readCommitMessage(canonical ?? message);

  const handover: GateReport = config === undefined
    ? { failures: [], warnings: [] }
    : await checkHandover(config, commit);

  const related = audience === "agents"
    ? await listWarnings(commit, config)
    : [];

  return {
    failures: [
      ...map(listFailures(commit, options), (output): GateEntry => {
        return { step, output };
      }),
      ...(await listDisclosures(commit, config)),
      ...handover.failures,
    ],
    warnings: [...handover.warnings, ...related],
    rewritten: canonical !== undefined,
  };
}
