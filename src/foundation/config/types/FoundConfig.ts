import type { Directory, File } from "#types";

/**
 * A project's root with what its config file exports, a function's result in its
 * place, or without a file, what the loader's caller made of its absence.
 */
export type FoundConfig<Missing> =
  | {
      readonly root: Directory;
      readonly file: File;
      readonly input: unknown;
    }
  | {
      readonly root: Directory;
      readonly file: undefined;
      readonly input: Missing;
    };
