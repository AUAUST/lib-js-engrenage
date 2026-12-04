import { nonEmpty, pipe, string } from "valibot";

import { createTagPreset } from "#project/docs/utils/createTagPreset.ts";

/**
 * Declares `@provisional`, marking a choice in trial on any declaration: a
 * required text body stating what the choice probes and what decides it, never
 * alongside `@stable`.
 *
 * @experimental
 */
export const provisional = createTagPreset({
  name: "provisional",
  body: "text",
  schema: pipe(
    string(),
    nonEmpty("state what the choice probes and what decides it"),
  ),
  excludes: ["stable"],
});
