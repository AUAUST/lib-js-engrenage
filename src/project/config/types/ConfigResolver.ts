import type { Resolver } from "#foundation/options/index.ts";
import type { ConfigContext } from "#project/config/types/ConfigContext.ts";
import type { ConfigSections } from "#project/config/types/ConfigSections.ts";

export type ConfigResolver = Resolver<ConfigContext, ConfigSections>;
