import { assemble } from "@auaust/toolkit/array";

import { validate } from "#foundation/options";
import { typescriptOptionsSchema } from "#tools/typescript/config/schemas/typescriptOptionsSchema.ts";
import { tsxExtensions } from "#tools/typescript/constants";

/**
 * The extensions TypeScript's options add to its own: `.tsx` once `tsx` names a
 * JSX flavour, and each extension `moduleExtensions` lists.
 *
 * @throws When the options are not TypeScript's.
 */
export function listTypescriptExtensions(
  options: Readonly<Record<string, unknown>>,
): readonly string[] {
  const {
    tsx,
    moduleExtensions = [],
  } = validate(typescriptOptionsSchema, options, "TypeScript language options");

  return assemble(tsx !== undefined && tsxExtensions, moduleExtensions);
}
