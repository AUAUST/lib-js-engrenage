import type { Simplify } from "@auaust/toolkit/types";

import type { DeclarationEntries } from "#foundation/options/types/DeclarationEntries.ts";
import type { InputOf } from "#foundation/options/types/InputOf.ts";

/**
 * An object option's input: each entry's input under its key, optional when that
 * input accepts `undefined`.
 */
export type ObjectInput<Entries extends DeclarationEntries> = Simplify<
  {
    [
      Key in keyof Entries as undefined extends InputOf<Entries[Key]>
        ? Key
        : never
    ]?: InputOf<Entries[Key]>;
  } & {
    [
      Key in keyof Entries as undefined extends InputOf<Entries[Key]>
        ? never
        : Key
    ]: InputOf<Entries[Key]>;
  }
>;
