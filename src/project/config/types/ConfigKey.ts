import type { ConfigSections } from "#project/config/types/ConfigSections.ts";

export type ConfigKey = Extract<keyof ConfigSections, string>;
