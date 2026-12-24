// @barrel types
export type * from "#foundation/references/types";
// @end

// @barrel utils
export { findCommitReferences } from "#foundation/references/utils/findCommitReferences.ts";
export { findRegisteredRepository } from "#foundation/references/utils/findRegisteredRepository.ts";
export { findShortName } from "#foundation/references/utils/findShortName.ts";
export { isSlug } from "#foundation/references/utils/isSlug.ts";
export { locateIssue } from "#foundation/references/utils/locateIssue.ts";
export { parseGhReference } from "#foundation/references/utils/parseGhReference.ts";
export { parseIssueReference } from "#foundation/references/utils/parseIssueReference.ts";
export { parseRepository } from "#foundation/references/utils/parseRepository.ts";
export { parseStem } from "#foundation/references/utils/parseStem.ts";
export { parseWorkReference } from "#foundation/references/utils/parseWorkReference.ts";
export { renderReference } from "#foundation/references/utils/renderReference.ts";
export { toDraftReference } from "#foundation/references/utils/toDraftReference.ts";
// @end
