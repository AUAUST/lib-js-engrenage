// @barrel types
export type * from "#metalbrain/records/matching/types";
// @end

// @barrel utils
export { createLiteralLeaf } from "#metalbrain/records/matching/utils/createLiteralLeaf.ts";
export { createRegexLeaf } from "#metalbrain/records/matching/utils/createRegexLeaf.ts";
export { createTextQuery } from "#metalbrain/records/matching/utils/createTextQuery.ts";
export { matchTiered } from "#metalbrain/records/matching/utils/matchTiered.ts";
export { normalizeText } from "#metalbrain/records/matching/utils/normalizeText.ts";
export { parseQuery } from "#metalbrain/records/matching/utils/parseQuery.ts";
export { prepareDocuments } from "#metalbrain/records/matching/utils/prepareDocuments.ts";
export { prepareText } from "#metalbrain/records/matching/utils/prepareText.ts";
export { rankDocuments } from "#metalbrain/records/matching/utils/rankDocuments.ts";
export { weighLeaf } from "#metalbrain/records/matching/utils/weighLeaf.ts";
// @end
