import { engrenage } from "#constants";
import { stateDirectory } from "#project/config/constants";
import type { File } from "#types";

/**
 * Committed record of the installed version of each package sync shows the
 * migration notes of, and the version it last upgraded from.
 */
export const migrationsFile = `${stateDirectory}/migrations.json` satisfies File;

/**
 * Sync target showing the migration notes of the packages `migratedPackages`
 * lists once they are upgraded.
 */
export const migrationsTarget = "migrations";

/**
 * The package `engrenage migrations` reads without one named.
 */
export const defaultMigrationsPackage = engrenage;

/**
 * The packages sync shows the migration notes of after an upgrade: engrenage,
 * the package sync runs after upgrading.
 */
export const migratedPackages: readonly string[] = [engrenage];

/**
 * Resource name of `migrationsFile`.
 */
export const migrationsResource = "state.migrations";
