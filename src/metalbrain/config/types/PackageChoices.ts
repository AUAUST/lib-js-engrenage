import type { ExtensionChoice } from "#nexus/extensions";
import type { PackageName } from "#types";

/**
 * What the project takes of each package, by name, and of planning, as
 * `@auaust/metalbrain/planning`; `*` stands for each whose own choice is silent.
 */
export type PackageChoices = { readonly name?: never } & {
  readonly [Name in PackageName | "*"]?: ExtensionChoice<
    "agents.instructions" | "agents.rules"
  >;
};
