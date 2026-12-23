import type { Section } from "#foundation/options/ports";

/**
 * A config key's section, with the name of the input it reads; `undefined` when
 * it reads none; `Config` is the resolver its host gives it.
 */
export interface KeyedSection<Config> {
  readonly input: string | undefined;
  readonly section: Section<unknown, Config>;
}
