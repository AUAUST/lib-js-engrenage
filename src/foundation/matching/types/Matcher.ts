import type { PreparedText } from "#foundation/matching/types/PreparedText.ts";
import type { QueryLeaf } from "#foundation/matching/types/QueryLeaf.ts";

export type Matcher = (leaf: QueryLeaf, field: PreparedText) => number;
