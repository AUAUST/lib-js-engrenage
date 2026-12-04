import type { DeclarationEntries } from "#foundation/options/types/DeclarationEntries.ts";
import type { ObjectOutput } from "#foundation/options/types/ObjectOutput.ts";

/**
 * An object option's value; when it can be disabled, flagged by `enabled`, its
 * disabled value standing in once disabled.
 */
export type ObjectResolution<Entries extends DeclarationEntries, Disabled> = [
  Disabled,
] extends [never]
  ? ObjectOutput<Entries>
  : | (ObjectOutput<Entries> & { readonly enabled: true })
    | (Disabled & { readonly enabled: false });
