import type { UnionToIntersection } from "@auaust/toolkit/types";

import type { Extension } from "#project/config/types/Extension.ts";
import type { ExtensionSections } from "#project/config/types/ExtensionSections.ts";

export type SectionsOf<Builtins> = UnionToIntersection<
  {
    readonly [Name in keyof Builtins]: Builtins[Name] extends Extension
      ? ExtensionSections<Builtins[Name]>
      : never;
  }[keyof Builtins]
>;
