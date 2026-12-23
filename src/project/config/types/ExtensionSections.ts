import type { Lazy } from "#foundation/modules";
import type { Section } from "#foundation/options";

/**
 * The resolved section of each config key `E` owns, by key; empty for an
 * extension owning no key.
 *
 * @stable
 */
export type ExtensionSections<E> = E extends {
  readonly owns: { readonly keys: infer Keys };
}
  ? {
      readonly [Key in keyof Keys]: Keys[Key] extends Lazy<
        Section<infer Output, never>
      >
        ? Output
        : never;
    }
  : Readonly<Record<never, never>>;
