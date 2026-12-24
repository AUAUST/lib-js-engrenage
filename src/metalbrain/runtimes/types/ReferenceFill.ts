/**
 * What fills a `@reference` block: its body, or why its reference resolves to no
 * file, leaving the block as written.
 */
export type ReferenceFill =
  | { readonly body: string }
  | { readonly unresolved: string };
