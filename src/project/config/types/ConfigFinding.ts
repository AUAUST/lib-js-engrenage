import type { Finding as ExtensionFinding } from "@auaust/nexus/extensions";
import type { Finding as OptionFinding } from "@auaust/nexus/options";

/**
 * Something the user may have to act on in the extensions or options of a config.
 */
export type ConfigFinding = ExtensionFinding | OptionFinding;
