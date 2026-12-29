import { writeFile } from "node:fs/promises";

import { join, map } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";

import { readTextFile } from "#foundation/filesystem";
import { describeThrown } from "#foundation/thrown";
import {
  canonicalizeCommitReferences,
  readCommitMessage,
  type CommitMessage,
} from "#tools/git";
import { createReferenceContext } from "#tools/github";
import { findDisclosure } from "#tools/metalbrain";
import { checkHandover } from "#workflows/gate/operations/checkHandover.ts";
import { listRelatedRecords } from "#workflows/gate/operations/listRelatedRecords.ts";
import { listMessageFailures } from "#workflows/gate/utils/listMessageFailures.ts";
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

const unknownContext: ReferenceContext = {
  repository: () => toPromise(undefined),
  registry: () => toPromise(new Map()),
};

interface MessageGateOptions {
  readonly audience: GateStepEntry["audience"];
  /**
   * `agents.attribution`: `false` refuses attribution lines, any other
   * value accepts them.
   */
  readonly attribution?: boolean | undefined;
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
      ...map(listMessageFailures(commit, options), (output): GateEntry => {
        return { step, output };
      }),
      ...(await listDisclosures(commit, config)),
      ...handover.failures,
    ],
    warnings: [...handover.warnings, ...related],
    rewritten: canonical !== undefined,
  };
}
