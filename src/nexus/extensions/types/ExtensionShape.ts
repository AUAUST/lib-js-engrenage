export interface ExtensionShape<
  Owned extends object = object,
  Slots extends object = object,
  Activation = unknown,
> {
  readonly name: string;
  readonly title?: string;
  readonly requires?: readonly string[];
  readonly when?: Activation;
  /**
   * What a listed package states of itself, among the `flags` its slots read.
   */
  readonly flags?: readonly string[];
  readonly owns?: Owned;
  readonly contributes?: {
    readonly [Slot in keyof Slots]?: readonly Slots[Slot][];
  };
}
