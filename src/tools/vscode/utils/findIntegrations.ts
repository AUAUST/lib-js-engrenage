import { every } from "@auaust/toolkit/array";

import { integrations } from "#tools/vscode/constants.ts";
import type { Integration } from "#tools/vscode/types/Integration.ts";
import type { PackageName } from "#types/PackageName.ts";

export function findIntegrations(
  hasDependency: (name: PackageName) => boolean,
): readonly Integration[] {
  return integrations.filter(({ requires }) => every(requires, hasDependency));
}
