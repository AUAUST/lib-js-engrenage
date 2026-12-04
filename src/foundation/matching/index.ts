// @barrel types
export type * from "#foundation/matching/types";
// @end

// @barrel utils
export { createLiteralLeaf } from "#foundation/matching/utils/createLiteralLeaf.ts";
export { createRegexLeaf } from "#foundation/matching/utils/createRegexLeaf.ts";
export { createTextQuery } from "#foundation/matching/utils/createTextQuery.ts";
export { matchTiered } from "#foundation/matching/utils/matchTiered.ts";
export { normalizeText } from "#foundation/matching/utils/normalizeText.ts";
export { parseQuery } from "#foundation/matching/utils/parseQuery.ts";
export { prepareDocuments } from "#foundation/matching/utils/prepareDocuments.ts";
export { prepareText } from "#foundation/matching/utils/prepareText.ts";
export { rankDocuments } from "#foundation/matching/utils/rankDocuments.ts";
export { weighLeaf } from "#foundation/matching/utils/weighLeaf.ts";
// @end
