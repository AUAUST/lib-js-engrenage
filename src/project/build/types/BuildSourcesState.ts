/**
 * A build against the sources it consumed: `outdated` once a commit up to `head`
 * changed them, `head` being `undefined` when the checkout has no commit.
 */
export type BuildSourcesState =
  | { readonly kind: "fresh" }
  | { readonly kind: "unrecorded" }
  | { readonly kind: "uncommitted"; readonly commit: string }
  | {
      readonly kind: "outdated";
      readonly commit: string;
      readonly head: string | undefined;
    };
