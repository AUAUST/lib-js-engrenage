import type { Declaration } from "#foundation/options/ports/Declaration.ts";

/**
 * The input `Source` declares; `never` when `Source` is no declaration.
 */
export type InputOf<Source> = Source extends Declaration<
  infer Input,
  unknown,
  never
>
  ? Input
  : never;
