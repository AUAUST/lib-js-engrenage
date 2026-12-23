import type { UnionToIntersection } from "@auaust/toolkit/types";

import type { ExtensionSections } from "#project/config/types/ExtensionSections.ts";

export type SectionsOf<Builtins> = UnionToIntersection<
  {
    readonly [Name in keyof Builtins]: ExtensionSections<Builtins[Name]>;
  }[keyof Builtins]
>;
