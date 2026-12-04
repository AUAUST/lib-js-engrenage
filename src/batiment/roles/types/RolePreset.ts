import type { Role } from "#batiment/roles/types/Role.ts";

/**
 * Builds a frozen role from the preset's defaults, each given option
 * replacing its field.
 */
export type RolePreset = (options?: Partial<Role>) => Role;
