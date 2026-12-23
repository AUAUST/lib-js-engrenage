import type { ExtensionChoices } from "#project/config/types/ExtensionChoices.ts";
import type { ExtensionOption } from "#project/config/types/ExtensionOption.ts";

/**
 * What `extensions` holds: a list, or what to take of each library.
 */
export type ExtensionsOption = readonly ExtensionOption[] | ExtensionChoices;
