// @barrel types
export type * from "#foundation/matching/types/DocumentField.ts";
export type * from "#foundation/matching/types/LeafWeight.ts";
export type * from "#foundation/matching/types/Matcher.ts";
export type * from "#foundation/matching/types/PreparedDocuments.ts";
export type * from "#foundation/matching/types/PreparedText.ts";
export type * from "#foundation/matching/types/QueryLeaf.ts";
export type * from "#foundation/matching/types/QueryNode.ts";
export type * from "#foundation/matching/types/RankedDocument.ts";
export type * from "#foundation/matching/types/TextWord.ts";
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
