import type { Declaration } from "#foundation/options/ports";
import type { DeclarationEntries } from "#foundation/options/types/DeclarationEntries.ts";

type ContextOf<Source> = Source extends Declaration<
  unknown,
  unknown,
  infer Context
>
  ? Context
  : unknown;

/**
 * The resolve context an object option needs: the intersection of its
 * entries' contexts.
 */
export type ObjectContext<Entries extends DeclarationEntries> = {
  [Key in keyof Entries]: (context: ContextOf<Entries[Key]>) => void;
}[keyof Entries] extends (context: infer Context) => void
  ? Context
  : unknown;
