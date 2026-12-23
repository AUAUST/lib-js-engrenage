import type { QueryLeaf } from "#metalbrain/records/matching/types/QueryLeaf.ts";

export type QueryNode =
  | QueryLeaf
  | { readonly kind: "all"; readonly children: readonly QueryNode[] }
  | {
      readonly kind: "any";
      readonly children: readonly QueryNode[];
      readonly min: number;
    }
  | { readonly kind: "not"; readonly child: QueryNode };
