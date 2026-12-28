import type { MetalbrainInput } from "@auaust/metalbrain/config";
import type { MaybeAsyncFn } from "@auaust/toolkit/types";

type Value<Option> = Exclude<Option, (...args: never[]) => unknown>;

type OwnGithub = Omit<
  NonNullable<Awaited<Value<MetalbrainInput["github"]>>>,
  "repository" | "repositories"
>;

/**
 * What a project states in `.config/metalbrain.ts` beside its engrenage config:
 * metalbrain's options, but those engrenage's config holds and the answers
 * engrenage gives itself.
 */
export type MetalbrainDefinition = Omit<
  MetalbrainInput,
  | "attribution"
  | "extensions"
  | "foreignDirectives"
  | "github"
  | "host"
  | "instructionFiles"
  | "localFiles"
  | "preferred"
> & {
  /**
   * The issue contract, labels, owners and planning; the repositories come from
   * `package.json` and engrenage's `github.repositories`.
   */
  readonly github?: OwnGithub | MaybeAsyncFn<OwnGithub>;
};
