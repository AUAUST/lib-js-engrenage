import { filter } from "@auaust/toolkit/array";

import {
  addRuleCommand,
  agentFileChecks,
  agentFileReports,
} from "#metalbrain/commands/constants";
import { isProjectFile } from "#metalbrain/commands/operations/isProjectFile.ts";
import { listGeneratedRules } from "#metalbrain/commands/operations/listGeneratedRules.ts";
import { loadInstructionInputs } from "#metalbrain/commands/operations/loadInstructionInputs.ts";
import { loadLoadPlans } from "#metalbrain/commands/operations/loadLoadPlans.ts";
import { locateInstruction } from "#metalbrain/commands/operations/locateInstruction.ts";
import { reportAgentFiles } from "#metalbrain/commands/operations/reportAgentFiles.ts";
import { resolveRecordWriteOptions } from "#metalbrain/commands/operations/resolveRecordWriteOptions.ts";
import {
  findCitationViolations,
  findMissingFragmentFiles,
  findReadingViolations,
  findTableCellViolations,
  settleWordCaps,
} from "#metalbrain/instructions";
import {
  tableCellWords,
  wordCapsFileName,
} from "#metalbrain/instructions/constants";
import { recordKinds } from "#metalbrain/kinds/constants";
import {
  findNamespaceViolations,
  findRecordViolations,
  throwViolations,
} from "#metalbrain/records";
import { hasPreferredAgents } from "#metalbrain/runtimes";
import { metalbrainStateDirectory } from "#metalbrain/workspace/constants";
import type { ProjectSource } from "#metalbrain/commands/ports";
import type {
  AgentFileCheck,
  AgentFileFailure,
  AgentFileReport,
  InstructionInputs,
} from "#metalbrain/commands/types";

type CheckRun = (
  source: ProjectSource,
  inputs: InstructionInputs,
) => Promise<void>;

const runs: Readonly<Record<AgentFileCheck, CheckRun>> = {
  async "records"(source) {
    const violations = findNamespaceViolations(recordKinds);

    for (const kind of recordKinds) {
      violations.push(
        ...(await findRecordViolations(
          source.filesystem,
          kind,
          await resolveRecordWriteOptions(source, kind),
        )),
      );
    }

    throwViolations(
      "Agent records depart from their file schemas:",
      violations,
    );
  },
  async "table-cells"({ filesystem }, { agents }) {
    throwViolations(
      `Instruction table cells exceed ${tableCellWords} words:`,
      await findTableCellViolations({
        filesystem,
        instructionFiles: agents.instructionFiles,
      }),
    );
  },
  async "fragment-files"(_source, inputs) {
    throwViolations(
      "Instruction fragments reference project files that do not exist; create each file or remove its fragment:",
      await findMissingFragmentFiles({
        ...inputs,
        instructionFiles: inputs.agents.instructionFiles,
        addRuleCommand,
      }),
    );
  },
  async "citations"(source, { agents, runtimes }) {
    const generated = await listGeneratedRules(source);

    throwViolations(
      "Agent instructions cite targets that do not exist; name the target, or put text citing none in a code span:",
      await findCitationViolations({
        filesystem: source.filesystem,
        instructionFiles: agents.instructionFiles,
        runtimes: filter(runtimes, ({ name }) => {
          return agents.preferred?.some((agent) => agent === name) === true;
        }),
        generated: new Set(generated.keys()),
        async locate(reference, file) {
          return locateInstruction(source, reference, file);
        },
      }),
    );
  },
  async "readings"({ root }, { fragments, instructions, runtimes }) {
    throwViolations(
      "Instruction entries misstate what their readers read; value each document and rule in the entry's readings, each reader of a rule in its readers:",
      await findReadingViolations({
        instructions,
        fragments,
        skillDirectories: runtimes.flatMap(({ skills }) => {
          return skills ?? [];
        }),
        async isOwned(file) {
          return isProjectFile(root, file);
        },
      }),
    );
  },
  async "word-caps"(source, { workspace }) {
    const plans = await loadLoadPlans(source);

    if (plans.size === 0) {
      return;
    }

    throwViolations(
      `Roles and rules over their word caps in ${metalbrainStateDirectory}/${wordCapsFileName}:`,
      await settleWordCaps(workspace, [...plans.values()]),
    );
  },
};

/**
 * Checks the agent files of `source`'s project as staged, then reports what needs
 * no failure: the step of a sync a host calls once they are written. Stages only
 * lowered word caps, and answers each check that failed, having run them all.
 */
export async function checkAgentFiles(
  source: ProjectSource,
  {
    checks = agentFileChecks,
    reports = agentFileReports,
  }: {
    /**
     * The checks to run, all by default.
     */
    checks?: readonly AgentFileCheck[];
    /**
     * What to report, all by default.
     */
    reports?: readonly AgentFileReport[];
  } = {},
): Promise<readonly AgentFileFailure[]> {
  if (!hasPreferredAgents(await source.loadAgents())) {
    return [];
  }

  const failures: AgentFileFailure[] = [];

  for (const check of checks) {
    try {
      await runs[check](source, await loadInstructionInputs(source));
    } catch (error) {
      failures.push({ check, error });
    }
  }

  await reportAgentFiles(source, reports);

  return failures;
}
