import type { Section } from "#foundation/options/ports/Section.ts";

/**
 * A config key's section, with the name of the input it reads; `undefined`
 * when it reads none.
 */
export interface KeyedSection {
  readonly input: string | undefined;
  readonly section: Section;
}
