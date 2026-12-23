import { freeze } from "@auaust/toolkit/object";

import type { GlobalScope, KeyScope } from "#project/config/types";
import type { Directory } from "#types";

/**
 * Directory of the state files engrenage keeps in a project.
 */
export const stateDirectory = ".config/engrenage" satisfies Directory;

export const defaultDefineTypes = true;

export const defaultGlobalScope = "all" satisfies GlobalScope;

export const globalScopes = freeze(["all", "test", "build"] as const);

export const definitionKey = "~definition";

export const declarationKey = "~declaration";

export const globalNamePattern = freeze(
  /^(?:import\.meta|[$A-Z_a-z][\w$]*)(?:\.[$A-Z_a-z][\w$]*)*$/,
);

/**
 * An npm package name, scoped or not, without a subpath.
 */
export const packageNamePattern = freeze(/^(?:@[\w.~-]+\/)?[\w~-][\w.~-]*$/);

export const unpresettable: readonly string[] = freeze([
  "preset",
  "extensions",
]);

export const keyScopes = freeze(["project", "scoped", "inherited"] as const);

export const defaultKeyScope = "scoped" satisfies KeyScope;
