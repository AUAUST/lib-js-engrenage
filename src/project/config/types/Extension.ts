import type {
  ExtensionShape,
  SlotDeclaration,
} from "#foundation/extensions/index.ts";
import type { DirectiveDeclaration } from "#project/config/types/DirectiveDeclaration.ts";
import type { ExtensionActivation } from "#project/config/types/ExtensionActivation.ts";
import type { FileResource } from "#project/config/types/FileResource.ts";
import type { KeyDeclaration } from "#project/config/types/KeyDeclaration.ts";

/**
 * An engrenage extension: the config keys, slots, file resources and parts,
 * block directives and line markers it owns, and its slot entries; with `when`,
 * active only where its activation holds.
 *
 * @stable
 */
export interface Extension extends ExtensionShape<
  {
    readonly keys?: Readonly<Record<string, KeyDeclaration>>;
    readonly slots?: Readonly<Record<string, SlotDeclaration>>;
    readonly files?: Readonly<Record<string, FileResource>>;
    readonly parts?: Readonly<Record<`${string}#${string}`, true>>;
    readonly directives?: Readonly<Record<string, DirectiveDeclaration>>;
    readonly markers?: Readonly<Record<string, true>>;
  },
  {
    readonly [Slot in keyof Engrenage.Slots]?: readonly Engrenage.Slots[Slot][];
  },
  ExtensionActivation
> {
  /**
   * Package root URL, slash-terminated; its `./metalbrain/<kind>/*.md` exports
   * hold the bodies of what it registers in `agents.instructions`.
   */
  readonly root?: URL;
  /**
   * Engrenage versions supported, as a semver range including prereleases;
   * loading fails outside it or on an invalid range.
   */
  readonly compatibility?: { readonly engrenage: string };
}
