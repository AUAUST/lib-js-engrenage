import type {
  backlog,
  backlogRecordIndex,
  scratchpadFile,
  scratchpadPlaceholder,
} from "@auaust/metalbrain/backlog/constants";
import type {
  checkAgentFiles,
  createDisclosurePolicy,
  isProjectFile,
  loadHostedSource,
  loadInstructionInputs,
  writeAgentFiles,
} from "@auaust/metalbrain/commands";
import type {
  metalbrainFeature,
  ownAgents,
  ownFeatures,
  ownLocalFiles,
} from "@auaust/metalbrain/commands/constants";
import type { debtMarker } from "@auaust/metalbrain/debt/constants";
import type { statsDirectory } from "@auaust/metalbrain/hooks/constants";
import type {
  addAgentRules,
  bindAgentFillers,
  formatReferenceMarker,
  formatTextReference,
  getMissingRuleTemplates,
  installAgentsFile,
  listReferenceFiles,
} from "@auaust/metalbrain/instructions";
import type {
  endMarker,
  handoffsDirectory,
  instructionDirectories,
  instructionSlot,
  reportsDirectory,
  rulesDirectory,
  wordCapsFileName,
} from "@auaust/metalbrain/instructions/constants";
import type { formatRecordTree } from "@auaust/metalbrain/kinds";
import type { recordFiles } from "@auaust/metalbrain/kinds/constants";
import type { metalbrainPlugin } from "@auaust/metalbrain/lint";
import type {
  issueDraftsDirectory,
  locateGithubSnapshot,
} from "@auaust/metalbrain/planning";
import type { planningSheetRule } from "@auaust/metalbrain/planning/constants";
import type {
  findSimilarRecords,
  writeRecordIndex,
} from "@auaust/metalbrain/records";
import type {
  addAgentSkills,
  createReferenceFiller,
  getInstructionTemplates,
  hasPreferredAgents,
} from "@auaust/metalbrain/runtimes";
import type { metalbrainStateDirectory } from "@auaust/metalbrain/workspace/constants";

import { metalbrain, packageJsonFile } from "#constants";
import { findInstalledPackage } from "#foundation/data";
import { resolve } from "#foundation/filesystem";
import { MissingMetalbrainError } from "#tools/metalbrain/package/errors/MissingMetalbrainError.ts";
import type { Directory } from "#types";

/**
 * What engrenage uses of the entries metalbrain's package exports, by their path.
 */
interface Entries {
  readonly "backlog/constants": {
    readonly backlogRecordIndex: typeof backlogRecordIndex;
    readonly scratchpadFile: typeof scratchpadFile;
    readonly scratchpadPlaceholder: typeof scratchpadPlaceholder;
    readonly backlog: typeof backlog;
  };
  readonly "commands": {
    readonly checkAgentFiles: typeof checkAgentFiles;
    readonly createDisclosurePolicy: typeof createDisclosurePolicy;
    readonly isProjectFile: typeof isProjectFile;
    readonly loadHostedSource: typeof loadHostedSource;
    readonly loadInstructionInputs: typeof loadInstructionInputs;
    readonly writeAgentFiles: typeof writeAgentFiles;
  };
  readonly "commands/constants": {
    readonly metalbrainFeature: typeof metalbrainFeature;
    readonly ownFeatures: typeof ownFeatures;
    readonly ownAgents: typeof ownAgents;
    readonly ownLocalFiles: typeof ownLocalFiles;
  };
  readonly "debt/constants": {
    readonly debtMarker: typeof debtMarker;
  };
  readonly "hooks/constants": {
    readonly statsDirectory: typeof statsDirectory;
  };
  readonly "instructions": {
    readonly addAgentRules: typeof addAgentRules;
    readonly bindAgentFillers: typeof bindAgentFillers;
    readonly formatReferenceMarker: typeof formatReferenceMarker;
    readonly formatTextReference: typeof formatTextReference;
    readonly getMissingRuleTemplates: typeof getMissingRuleTemplates;
    readonly installAgentsFile: typeof installAgentsFile;
    readonly listReferenceFiles: typeof listReferenceFiles;
  };
  readonly "instructions/constants": {
    readonly endMarker: typeof endMarker;
    readonly instructionDirectories: typeof instructionDirectories;
    readonly instructionSlot: typeof instructionSlot;
    readonly handoffsDirectory: typeof handoffsDirectory;
    readonly reportsDirectory: typeof reportsDirectory;
    readonly rulesDirectory: typeof rulesDirectory;
    readonly wordCapsFileName: typeof wordCapsFileName;
  };
  readonly "kinds": {
    readonly formatRecordTree: typeof formatRecordTree;
  };
  readonly "kinds/constants": {
    readonly recordFiles: typeof recordFiles;
  };
  readonly "lint": {
    readonly metalbrainPlugin: typeof metalbrainPlugin;
  };
  readonly "planning": {
    readonly issueDraftsDirectory: typeof issueDraftsDirectory;
    readonly locateGithubSnapshot: typeof locateGithubSnapshot;
  };
  readonly "planning/constants": {
    readonly planningSheetRule: typeof planningSheetRule;
  };
  readonly "records": {
    readonly findSimilarRecords: typeof findSimilarRecords;
    readonly writeRecordIndex: typeof writeRecordIndex;
  };
  readonly "runtimes": {
    readonly addAgentSkills: typeof addAgentSkills;
    readonly createReferenceFiller: typeof createReferenceFiller;
    readonly getInstructionTemplates: typeof getInstructionTemplates;
    readonly hasPreferredAgents: typeof hasPreferredAgents;
  };
  readonly "workspace/constants": {
    readonly metalbrainStateDirectory: typeof metalbrainStateDirectory;
  };
}

/**
 * The entry at `path` of the metalbrain package the project at `root` declares.
 *
 * @throws {Error} The package is not installed or lacks the entry.
 */
export async function loadMetalbrain<Path extends keyof Entries>(
  root: Directory,
  path: Path,
): Promise<Entries[Path]>;
export async function loadMetalbrain(
  root: Directory,
  path: string,
): Promise<unknown> {
  const source = resolve(root, packageJsonFile);

  const installed = await findInstalledPackage(metalbrain, {
    root,
    source,
    selfReference: false,
  });

  if (installed === undefined) {
    throw new MissingMetalbrainError(source);
  }

  const entry = await installed.locate(path);

  if (entry === undefined) {
    throw new Error(
      `${metalbrain}, which ${source} declares, exports no \`${path}\`: upgrade it with @auaust/engrenage`,
    );
  }

  return entry.loadModule();
}
