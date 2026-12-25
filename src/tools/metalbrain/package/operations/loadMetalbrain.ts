import { metalbrain, packageJsonFile } from "#constants";
import { findInstalledPackage } from "#foundation/data";
import { resolve } from "#foundation/filesystem";
import { MissingMetalbrainError } from "#tools/metalbrain/package/errors/MissingMetalbrainError.ts";
import { declaresMetalbrain } from "#tools/metalbrain/package/operations/declaresMetalbrain.ts";
import type { Directory } from "#types";

/**
 * What engrenage uses of its copy's entries, by the path either package
 * exports them at.
 */
const copies = {
  "backlog/constants": () => {
    return import("#metalbrain/backlog/constants");
  },
  async "commands"() {
    const {
      checkAgentFiles,
      createReferenceContext,
      isProjectFile,
      loadHostedSource,
      loadInstructionInputs,
      writeAgentFiles,
    } = await import("#metalbrain/commands");

    return {
      checkAgentFiles,
      createReferenceContext,
      isProjectFile,
      loadHostedSource,
      loadInstructionInputs,
      writeAgentFiles,
    };
  },
  "commands/constants": () => {
    return import("#metalbrain/commands/constants");
  },
  "debt/constants": () => {
    return import("#metalbrain/debt/constants");
  },
  async "instructions"() {
    const {
      addAgentRules,
      bindAgentFillers,
      formatReferenceMarker,
      formatTextReference,
      getMissingRuleTemplates,
      installAgentsFile,
      listReferenceFiles,
      listReferences,
      readInstructionPath,
    } = await import("#metalbrain/instructions");

    return {
      addAgentRules,
      bindAgentFillers,
      formatReferenceMarker,
      formatTextReference,
      getMissingRuleTemplates,
      installAgentsFile,
      listReferenceFiles,
      listReferences,
      readInstructionPath,
    };
  },
  "instructions/constants": () => {
    return import("#metalbrain/instructions/constants");
  },
  async "kinds"() {
    const { formatRecordTree } = await import("#metalbrain/kinds");

    return { formatRecordTree };
  },
  "kinds/constants": () => {
    return import("#metalbrain/kinds/constants");
  },
  async "lint"() {
    const { metalbrainPlugin } = await import("#metalbrain/lint");

    return { metalbrainPlugin };
  },
  async "planning"() {
    const {
      issueDraftsDirectory,
      locateGithubSnapshot,
    } = await import("#metalbrain/planning");

    return { issueDraftsDirectory, locateGithubSnapshot };
  },
  async "records"() {
    const {
      findSimilarRecords,
      writeRecordIndex,
    } = await import("#metalbrain/records");

    return { findSimilarRecords, writeRecordIndex };
  },
  async "runtimes"() {
    const {
      addAgentSkills,
      createReferenceFiller,
      getInstructionTemplates,
      hasPreferredAgents,
    } = await import("#metalbrain/runtimes");

    return {
      addAgentSkills,
      createReferenceFiller,
      getInstructionTemplates,
      hasPreferredAgents,
    };
  },
} as const;

type Entries = {
  readonly [Path in keyof typeof copies]: Awaited<
    ReturnType<(typeof copies)[Path]>
  >;
};

/**
 * The entry metalbrain exports at `path`, for the project at `root`: from the
 * package its `package.json` declares, else from engrenage's copy.
 *
 * @throws {Error} The declared package is not installed or lacks the entry.
 */
export async function loadMetalbrain<Path extends keyof Entries>(
  root: Directory,
  path: Path,
): Promise<Entries[Path]>;
export async function loadMetalbrain(
  root: Directory,
  path: keyof Entries,
): Promise<unknown> {
  if (!(await declaresMetalbrain(root))) {
    return copies[path]();
  }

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
