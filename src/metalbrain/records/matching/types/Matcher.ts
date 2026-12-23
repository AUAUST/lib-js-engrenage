import type { PreparedText } from "#metalbrain/records/matching/types/PreparedText.ts";
import type { QueryLeaf } from "#metalbrain/records/matching/types/QueryLeaf.ts";

export type Matcher = (leaf: QueryLeaf, field: PreparedText) => number;
