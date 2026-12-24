import type { OptionSource } from "#batiment/report";
import type { Directories, Globs } from "#types";

export interface NamespacePlacement {
  readonly name: string;
  /**
   * Describes the namespace's files as an import category in the project map;
   * unset, a title naming the namespace.
   */
  readonly title?: string;
  /**
   * The namespace kind the config names for that namespace, with the option
   * it comes from.
   */
  readonly kind: { readonly value: string; readonly config: OptionSource };
  /**
   * The directories of the namespace, relative to its scope.
   */
  readonly dirs: Directories;
  /**
   * Globs, matched at its scope's root, of the namespace's root files.
   */
  readonly files: Globs;
  /**
   * The purpose the config states for an unstructured namespace, which its
   * `.namespace.json` overrides.
   */
  readonly purpose?: { readonly value: string; readonly config: OptionSource };
  /**
   * The debt the config states for an unstructured namespace, which its
   * `.namespace.json` overrides.
   */
  readonly debt?: { readonly value: string; readonly config: OptionSource };
  /**
   * The fields extensions contribute that the config sets for an unstructured
   * namespace, by name, each overridden by its `.namespace.json`.
   */
  readonly contributed?: Readonly<
    Partial<
      Record<string, { readonly value: unknown; readonly config: OptionSource }>
    >
  >;
}
