import type { Resolver } from "#foundation/options";
import type { ConfigContext } from "#project/config/types/ConfigContext.ts";
import type { ConfigSections } from "#project/config/types/ConfigSections.ts";

/**
 * The config a section receives: it resolves the other config keys and gives the
 * context a loaded config holds.
 *
 * @stable
 */
export type ConfigResolver = Resolver<ConfigContext, ConfigSections>;
