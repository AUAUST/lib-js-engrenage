import type {
  checkProject,
  checkRecords,
  fillReference,
  findDisclosure,
  findRelatedRecords,
  getContributionSlots,
  installSetup,
  listAgents,
  listContributors,
  listFiles,
  listGeneratedRules,
  listMissingSetup,
  listReferenceFiles,
  loadLintPlugin,
  openProject,
  reportProject,
  syncProject,
} from "@auaust/metalbrain/hosting/v1";

/**
 * What engrenage uses of metalbrain's package.
 */
export interface MetalbrainHosting {
  readonly checkProject: typeof checkProject;
  readonly checkRecords: typeof checkRecords;
  readonly fillReference: typeof fillReference;
  readonly findDisclosure: typeof findDisclosure;
  readonly findRelatedRecords: typeof findRelatedRecords;
  readonly getContributionSlots: typeof getContributionSlots;
  readonly installSetup: typeof installSetup;
  readonly listAgents: typeof listAgents;
  readonly listContributors: typeof listContributors;
  readonly listFiles: typeof listFiles;
  readonly listGeneratedRules: typeof listGeneratedRules;
  readonly listMissingSetup: typeof listMissingSetup;
  readonly listReferenceFiles: typeof listReferenceFiles;
  readonly loadLintPlugin: typeof loadLintPlugin;
  readonly openProject: typeof openProject;
  readonly reportProject: typeof reportProject;
  readonly syncProject: typeof syncProject;
}
