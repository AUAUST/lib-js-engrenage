import { freeze } from "@auaust/toolkit/object";
import type { DeepReadonly } from "@auaust/toolkit/types";

import { noEffects } from "#batiment/effects/constants";
import type { ResolvedRoles } from "#batiment/roles/types";

// @debt structure finds the index and entry roles by these names, while a preset's `name` option lets a project rename them
export const indexRoleName = "index";

export const entryRoleName = "entrypoint";

export const executableRoleName = "executable";

export const constantsRoleName = "constants";

export const programRoleName = "program";

export const roleSurfaces = freeze(["barrel", "modules"] as const);

export const roleContractDefaults = freeze({
  nesting: 0,
  index: false,
  public: false,
  collected: false,
  typeOnly: false,
  stateful: false,
  optIn: false,
  strict: false,
  unique: false,
  required: false,
} as const);

export const noRoles = freeze({
  roles: freeze({}),
  aliases: freeze({}),
  effects: noEffects,
}) satisfies DeepReadonly<ResolvedRoles>;

export const rolePlaceholderPattern = "<([A-Za-z]+)>";

export const roleFilePlaceholders = freeze(["domain"] as const);

export const roleCompanionPlaceholders = freeze(["domain", "name"] as const);
