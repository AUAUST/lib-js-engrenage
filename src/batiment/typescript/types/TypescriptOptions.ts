import type { InferInput } from "valibot";

import type { typescriptOptionsSchema } from "#batiment/typescript/config/schemas/typescriptOptionsSchema.ts";

/**
 * The options an environment selects the TypeScript language with: `tsx` names
 * its `.tsx` files' JSX flavour, `moduleExtensions` the `.mts` and `.cts`
 * formats it uses beside `.ts`.
 */
export type TypescriptOptions = InferInput<typeof typescriptOptionsSchema>;
