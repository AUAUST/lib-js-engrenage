import type { ExtensionChoice } from "#nexus/extensions/types/ExtensionChoice.ts";
import type { PackageName } from "#types";

/**
 * What a config lists: an extension object, a package by its name, or what to
 * take of each library, by name; `name` marks an extension object.
 */
export type ListedOption<Extension> =
  | Extension
  | PackageName
  | ({ readonly name?: never } & {
      readonly [name: string]: ExtensionChoice | undefined;
    });
