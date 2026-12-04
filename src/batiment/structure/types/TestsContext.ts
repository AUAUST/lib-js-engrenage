import type { NamespaceStructure } from "#batiment/structure/types/NamespaceStructure.ts";
import type { Directories } from "#types/Directories.ts";

export interface TestsContext {
  readonly mirror: boolean;
  readonly namespaces: Readonly<
    Partial<
      Record<
        string,
        {
          readonly dirs: Directories;
          readonly structure: NamespaceStructure | undefined;
        }
      >
    >
  >;
}
