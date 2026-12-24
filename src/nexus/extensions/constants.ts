import { freeze } from "@auaust/toolkit/object";

/**
 * Name standing, in a choice, for everything it does not name.
 */
export const everyName = "*";

/**
 * An npm package name, scoped or not, without a subpath.
 */
export const packageNamePattern = freeze(/^(?:@[\w.~-]+\/)?[\w~-][\w.~-]*$/);
