import { includes, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { includes as toolkitIncludes, trimEnd } from "@auaust/toolkit/string";

import { loadStepSource } from "#tools/metalbrain/adapters/loadStepSource.ts";
import { agentsFile } from "#tools/metalbrain/constants";
import { declaresMetalbrain, loadMetalbrain } from "#tools/metalbrain/package";
import type { Step, StepContext } from "#project/steps";

const skills = ["analysis", "curation"];

async function loadParts(context: StepContext) {
  const { root } = context.context;

  const [
    constants,
    instructionConstants,
    commands,
    instructions,
    records,
    runtimes,
    source,
  ] = await awaitAll([
    loadMetalbrain(root, "backlog/constants"),
    loadMetalbrain(root, "instructions/constants"),
    loadMetalbrain(root, "commands"),
    loadMetalbrain(root, "instructions"),
    loadMetalbrain(root, "records"),
    loadMetalbrain(root, "runtimes"),
    loadStepSource(context),
  ]);

  const { endMarker, instructionDirectories } = instructionConstants;

  return {
    ...constants,
    ...commands,
    ...instructions,
    ...records,
    ...runtimes,
    endMarker,
    source,
    sectionReference: instructions.formatTextReference(
      source.textPackage.name,
      `${instructionDirectories.section}/backlog.md`,
    ),
  };
}

export function createBacklogStep(): Step {
  return {
    name: "shared backlog",
    message: "Set up the shared backlog in .ai/backlog/ and scratchpad in .ai/scratchpad.md?",
    async isMissing(context) {
      if (!(await declaresMetalbrain(context.context.root))) {
        return false;
      }

      const { filesystem, getAgents } = context;

      if (
        (getAgents()?.length ?? 0) === 0 ||
        !(await filesystem.exists(agentsFile))
      ) {
        return false;
      }

      const {
        backlogRecordIndex,
        scratchpadFile,
        loadInstructionInputs,
        getMissingRuleTemplates,
        getInstructionTemplates,
        source,
        sectionReference,
      } = await loadParts(context);

      const instructions = await filesystem.read(agentsFile);

      if (
        !(await filesystem.exists(backlogRecordIndex)) ||
        !(await filesystem.exists(scratchpadFile)) ||
        !(toolkitIncludes(instructions, sectionReference) ?? false)
      ) {
        return true;
      }

      const inputs = await loadInstructionInputs(source);

      const [missingRules, { skills: skillTemplates }] = await awaitAll([
        getMissingRuleTemplates(inputs),
        getInstructionTemplates(inputs),
      ]);

      if (some(missingRules, ({ name }) => name === "backlog")) {
        return true;
      }

      for (const { name, files } of skillTemplates) {
        if (!includes(skills, name)) {
          continue;
        }

        for (const { file } of files) {
          if (!(await filesystem.exists(file))) {
            return true;
          }
        }
      }

      return false;
    },
    async plan(context) {
      const { filesystem } = context;

      const {
        backlog,
        backlogRecordIndex,
        scratchpadFile,
        scratchpadPlaceholder,
        endMarker,
        loadInstructionInputs,
        writeAgentFiles,
        addAgentRules,
        formatReferenceMarker,
        writeRecordIndex,
        addAgentSkills,
        source,
        sectionReference,
      } = await loadParts(context);

      if (!(await filesystem.exists(backlogRecordIndex))) {
        await writeRecordIndex(filesystem, backlog);
      }

      const instructions = await filesystem.read(agentsFile);

      if (instructions === undefined) {
        throw new Error(`Create ${agentsFile} before setting up the backlog`);
      }

      if (!toolkitIncludes(instructions, sectionReference)) {
        await filesystem.write(
          agentsFile,
          `${trimEnd(instructions)}\n\n${formatReferenceMarker(sectionReference)}\n${endMarker}\n`,
        );
      }

      if (!(await filesystem.exists(scratchpadFile))) {
        await filesystem.write(
          scratchpadFile,
          `# Scratchpad\n\n<!-- scratchpad-placeholder -->\n\n${scratchpadPlaceholder}\n`,
        );
      }

      const inputs = await loadInstructionInputs(source);

      await addAgentRules(inputs, ["backlog"]);

      await addAgentSkills(inputs, skills);

      await writeAgentFiles(source, { parts: ["instructions"] });
    },
  };
}
