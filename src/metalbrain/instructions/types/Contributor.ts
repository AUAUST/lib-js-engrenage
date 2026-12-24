import type { InstructionEntry } from "#metalbrain/instructions/ports";
import type { ExtensionShape, SlotDeclaration } from "#nexus/extensions";

/**
 * What contributes instructions to a project, and rules of the shape `Rule`;
 * inactive when `when` is `false`.
 */
export interface Contributor<
  Rule extends { readonly name: string } = { readonly name: string },
> extends ExtensionShape<
  { readonly slots?: Readonly<Record<string, SlotDeclaration>> },
  {
    "agents.instructions": InstructionEntry;
    "agents.rules": Rule;
  },
  boolean
> {
  /**
   * Root of the package shipping the bodies, slash-terminated.
   */
  readonly root?: URL;
}
