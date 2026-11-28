/**
 * The source setting an option value: the input, a named default layer, or the
 * declaration's own default.
 */
export type ValueOrigin =
  | { readonly layer: "input" }
  | { readonly layer: "default"; readonly name: string }
  | { readonly layer: "declaration" };
