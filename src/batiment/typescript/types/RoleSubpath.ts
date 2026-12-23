/**
 * The `subpath` of a role: what it takes, and whether its resolved contract
 * exposes its files as package subpaths, everywhere or at the `root` only.
 */
export interface RoleSubpath {
  readonly input: boolean | "root" | undefined;
  readonly value: boolean | "root";
}
