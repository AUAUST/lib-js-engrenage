import type { PackageName } from "#types";

type PresetName = (string & {}) | keyof Engrenage.Presets;

/**
 * When an extension is active in a scope: while every condition its
 * variant sets holds.
 */
export type ExtensionActivation =
  | {
      /**
       * Package the scope must depend on.
       */
      readonly installed: PackageName;
      /**
       * Preset the scope's input must select.
       */
      readonly preset?: PresetName;
    }
  | {
      /**
       * Preset the scope's input must select.
       */
      readonly preset: PresetName;
    }
  | {
      /**
       * Dotted path of a config key that must resolve to `true`.
       */
      readonly config: string;
    }
  | {
      /**
       * Language an active environment of the project must select, as its batiment
       * language extension names it.
       */
      readonly language: string;
    };
