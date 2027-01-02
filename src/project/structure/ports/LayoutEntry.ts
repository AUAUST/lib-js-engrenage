import type { EntryShape } from "@auaust/nexus/extensions";

import type { LayoutDefinitionEntry } from "#batiment/definitions";
import type { Layout } from "#batiment/structure";
import type { Loadable } from "#foundation/modules";

/**
 * A layout, contributed to the `layouts` slot: the shape of an environment's
 * tree, in place of the namespace and domain walk.
 */
export interface LayoutEntry extends EntryShape {
  /**
   * The name of the layout, which environment kinds and options select it by.
   */
  readonly name: string;
  /**
   * Loads the layout.
   */
  load(): Promise<Loadable<Layout>>;
}

declare global {
  namespace Engrenage {
    interface Slots {
      layouts: LayoutEntry;
      layoutDefinitions: LayoutDefinitionEntry;
    }
  }
}
