import type { BatimentRules, StructurePlugin } from "#batiment/typescript";

type PackRules = {
  readonly [Name in keyof BatimentRules]: BatimentRules[Name] | "info";
};

/**
 * Batiment's lint plugin, its packs also accepting the `info` severity.
 */
export interface StructureLint extends Omit<StructurePlugin, "configs"> {
  readonly configs: Readonly<
    Record<keyof StructurePlugin["configs"], { readonly rules: PackRules }>
  >;
}
