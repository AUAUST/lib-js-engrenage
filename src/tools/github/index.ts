// @debt should provide a way to generate re-exports for subdomains
export {
  createGithubClient,
  fetchGithubSnapshot,
  isMissingResource,
  readGithubSnapshot,
  readOriginRepository,
  resolveCurrentRepository,
  resolveRepository,
  type GithubSnapshot,
} from "#tools/github/issues/api";
export {
  checkGithubCommand,
  checkIssue,
  checkIssueTree,
  explainIssueBypass,
  formatIssueCheck,
  formatIssueTreeCheck,
  isBlockingFinding,
  measureIssueWrite,
  parseGithubCommand,
  readGithubBody,
  resolveIssueCheckouts,
  resolveLocalCheckout,
  type ContractNames,
  type GithubWrite,
  type IssueAudience,
  type LinkedCheckout,
} from "#tools/github/issues/contract";
export {
  checkDraftFile,
  checkIssues,
  claimIssues,
  createDraft,
  publishIssues,
  releaseIssues,
} from "#tools/github/issues/drafts";
export {
  readIssue,
  readIssueTree,
  renderIssueRead,
  renderIssueSearch,
  renderIssueTree,
  resolveIssueReference,
  searchIssues,
  type IssueSearchState,
} from "#tools/github/issues/reads";
export {
  issueCache,
  issueDraftsDirectory,
} from "#tools/github/issues/reads/constants";
export {
  closeIssue,
  commentIssue,
  type CloseReason,
} from "#tools/github/issues/writes";
export type {
  DraftSettler,
  GitReader,
  PlanningHost,
} from "#tools/github/issues/host";

// @barrel setup
export { createRepositoryStep } from "#tools/github/setup/createRepositoryStep.ts";
export { createWorkflowsStep } from "#tools/github/setup/createWorkflowsStep.ts";
export { syncWorkflowFiles } from "#tools/github/setup/syncWorkflowFiles.ts";
// @end

// @barrel config/sections
export { githubSection } from "#tools/github/config/sections/githubSection.ts";
// @end

// @barrel operations
export { fetchLabelDiff } from "#tools/github/operations/fetchLabelDiff.ts";
export { locateWorkflowFiles } from "#tools/github/operations/locateWorkflowFiles.ts";
export { pruneLabels } from "#tools/github/operations/pruneLabels.ts";
export { refreshGithubSnapshot } from "#tools/github/operations/refreshGithubSnapshot.ts";
export { renderWorkflow } from "#tools/github/operations/renderWorkflow.ts";
export { renderWorkflowSet } from "#tools/github/operations/renderWorkflowSet.ts";
export { syncLabels } from "#tools/github/operations/syncLabels.ts";
// @end

// @barrel utils
export { diffLabels } from "#tools/github/utils/diffLabels.ts";
export { parseManifestRepository } from "#tools/github/utils/parseManifestRepository.ts";
export { resolveWorkflowSet } from "#tools/github/utils/resolveWorkflowSet.ts";
// @end

// @barrel config/schemas
export { contractNamesSchema } from "#tools/github/config/schemas/contractNamesSchema.ts";
export { githubSchema } from "#tools/github/config/schemas/githubSchema.ts";
// @end

// @barrel types
export type * from "#tools/github/types";
// @end

// @barrel adapters
export { gitReader } from "#tools/github/adapters/gitReader.ts";
// @end
