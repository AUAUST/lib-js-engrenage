import { freeze } from "@auaust/toolkit/object";

/**
 * Extensions of TypeScript files every project checks.
 */
export const typescriptExtensions = freeze([".ts"] as const);

/**
 * Extensions of TypeScript files holding JSX, checked when the config
 * sets a JSX flavour.
 */
export const tsxExtensions = freeze([".tsx"] as const);

/**
 * Extensions forcing a module format, which `typescript.moduleExtensions`
 * may opt in to.
 */
export const moduleExtensions = freeze([".mts", ".cts"] as const);

/**
 * Extensions any project may check as TypeScript.
 */
export const everyTypescriptExtension = freeze([
  ...typescriptExtensions,
  ...tsxExtensions,
  ...moduleExtensions,
] as const);

/**
 * Extension of type declaration files, which hold no module to check as code.
 */
export const declarationExtension = ".d.ts";

// @debt jsx flavours should be contributed by a typescript tsx extension that consumers can extend, not hard-coded
/**
 * JSX flavours `typescript.tsx` may name.
 */
export const jsxFlavours = freeze(["solid", "preact"] as const);

/**
 * The file making a directory of TypeScript or JavaScript modules a domain.
 */
export const moduleIndexFile = "index.ts";
