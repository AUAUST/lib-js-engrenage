import type { EntryShape } from "@auaust/nexus/extensions";

import type { Layout } from "#batiment/structure";

/**
 * A layout any extension or listed package supplies.
 */
export type LayoutDefinitionEntry = EntryShape & Layout;
