/**
 * How an option's layers combine: `list` composes adjustments, `tree` merges plain
 * objects at any depth, `object` and `record` merge each key by its own rule.
 */
export type LayerMerge =
  | { readonly kind: "replace" | "list" | "tree" }
  | {
      readonly kind: "object";
      readonly entries: Readonly<Record<string, LayerMerge>>;
      /**
       * Whether the option's own default lies under the layers when the input
       * leaves it unset.
       */
      readonly defaulted: boolean;
    }
  | { readonly kind: "record"; readonly value: LayerMerge }
  | { readonly kind: "reference"; target(): LayerMerge };
