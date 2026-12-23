import type { OptionSource } from "#batiment/report";
import type { File } from "#types";

/**
 * Where a domain's fields are set, by name: the metafiles or the config option
 * setting each. It holds `collects`, `publicRoles` and every field extensions
 * contribute that the domain sets.
 */
export type FieldSources = Readonly<
  Partial<
    Record<
      string,
      {
        readonly files: readonly File[];
        readonly config?: OptionSource;
      }
    >
  >
>;
