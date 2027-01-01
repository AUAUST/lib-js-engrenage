// @barrel utils
export { canonicalizeCommitReferences } from "#tools/git/utils/canonicalizeCommitReferences.ts";
export { createIgnoreMatcher } from "#tools/git/utils/createIgnoreMatcher.ts";
export { isCanonicalReferenceLine } from "#tools/git/utils/isCanonicalReferenceLine.ts";
export { normalizeInnerPath } from "#tools/git/utils/normalizeInnerPath.ts";
export { parseCommitReferenceLine } from "#tools/git/utils/parseCommitReferenceLine.ts";
export { readBodyLine } from "#tools/git/utils/readBodyLine.ts";
export { readCommitMessage } from "#tools/git/utils/readCommitMessage.ts";
export { renderCommitReference } from "#tools/git/utils/renderCommitReference.ts";
export { replaceCommitBody } from "#tools/git/utils/replaceCommitBody.ts";
// @end

// @barrel setup
export { createGitattributesStep } from "#tools/git/setup/createGitattributesStep.ts";
export { createGitignoreStep } from "#tools/git/setup/createGitignoreStep.ts";
// @end

// @barrel config/sections
export { gitSection } from "#tools/git/config/sections/gitSection.ts";
// @end

// @barrel operations
export { createGitEnvironment } from "#tools/git/operations/createGitEnvironment.ts";
export { createGitignorePresets } from "#tools/git/operations/createGitignorePresets.ts";
export { fillAttributesBlock } from "#tools/git/operations/fillAttributesBlock.ts";
export { fillIgnoreBlock } from "#tools/git/operations/fillIgnoreBlock.ts";
export { findMainBranch } from "#tools/git/operations/findMainBranch.ts";
export { findRepositoryRoot } from "#tools/git/operations/findRepositoryRoot.ts";
export { hashTrees } from "#tools/git/operations/hashTrees.ts";
export { isOnMainBranch } from "#tools/git/operations/isOnMainBranch.ts";
export { listChangedFiles } from "#tools/git/operations/listChangedFiles.ts";
export { listCommitFiles } from "#tools/git/operations/listCommitFiles.ts";
export { listExcludeFiles } from "#tools/git/operations/listExcludeFiles.ts";
export { listIgnoredGlobs } from "#tools/git/operations/listIgnoredGlobs.ts";
export { listIgnoreFiles } from "#tools/git/operations/listIgnoreFiles.ts";
export { listLocalFiles } from "#tools/git/operations/listLocalFiles.ts";
export { listNestedIgnoreFiles } from "#tools/git/operations/listNestedIgnoreFiles.ts";
export { listPartiallyStagedFiles } from "#tools/git/operations/listPartiallyStagedFiles.ts";
export { listRemovedFiles } from "#tools/git/operations/listRemovedFiles.ts";
export { listTreeChanges } from "#tools/git/operations/listTreeChanges.ts";
export { listUncompletedHandovers } from "#tools/git/operations/listUncompletedHandovers.ts";
export { listUnignoredFiles } from "#tools/git/operations/listUnignoredFiles.ts";
export { listUnstagedFiles } from "#tools/git/operations/listUnstagedFiles.ts";
export { locateIgnoreFiles } from "#tools/git/operations/locateIgnoreFiles.ts";
export { locateIndex } from "#tools/git/operations/locateIndex.ts";
export { locateRepositoryRoot } from "#tools/git/operations/locateRepositoryRoot.ts";
export { readCommit } from "#tools/git/operations/readCommit.ts";
export { readCommittedFile } from "#tools/git/operations/readCommittedFile.ts";
export { readHead } from "#tools/git/operations/readHead.ts";
export { readIgnorePatterns } from "#tools/git/operations/readIgnorePatterns.ts";
export { readObject } from "#tools/git/operations/readObject.ts";
export { readOriginRepository } from "#tools/git/operations/readOriginRepository.ts";
export { readOriginUrl } from "#tools/git/operations/readOriginUrl.ts";
export { readRenamedFiles } from "#tools/git/operations/readRenamedFiles.ts";
export { readStagedChanges } from "#tools/git/operations/readStagedChanges.ts";
export { resolveDiffBase } from "#tools/git/operations/resolveDiffBase.ts";
export { runGit } from "#tools/git/operations/runGit.ts";
export { withTemporaryIndex } from "#tools/git/operations/withTemporaryIndex.ts";
export { writeIndexTree } from "#tools/git/operations/writeIndexTree.ts";
// @end

// @barrel config/schemas
export { gitSchema } from "#tools/git/config/schemas/gitSchema.ts";
// @end

// @barrel ports
export type * from "#tools/git/ports";
// @end

// @barrel types
export type * from "#tools/git/types";
// @end

// @barrel adapters
export { gitSourceHistory } from "#tools/git/adapters/gitSourceHistory.ts";
// @end
