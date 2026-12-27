import type { ExtensionChoice } from "@auaust/nexus/extensions";

import type { BuiltinExtensionName } from "#project/config/types/BuiltinExtensionName.ts";
import type { ConfigSlots } from "#project/config/types/ConfigSlots.ts";
import type { PackageName } from "#types";

/**
 * What the project takes of each library, by name, `*` standing for each library
 * whose own choice is silent; `name` marks an extension instead.
 */
export type ExtensionChoices = { readonly name?: never } & {
  readonly [Name in BuiltinExtensionName | PackageName | "*"]?: ExtensionChoice<
    keyof ConfigSlots
  >;
};
