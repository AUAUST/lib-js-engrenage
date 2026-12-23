/**
 * The names an extension's loaded entry holds, in a slot whose names are known
 * only once its entries load.
 */
export interface OfferedNames {
  /**
   * Name of the extension contributing the entry.
   */
  readonly extension: string;
  /**
   * Each name, with whether a project taking the entry takes it unnamed.
   */
  readonly names: Readonly<Record<string, boolean>>;
}
