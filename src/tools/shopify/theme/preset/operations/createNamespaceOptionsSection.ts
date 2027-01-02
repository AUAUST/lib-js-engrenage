import { find } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import { declareSection, type Section } from "#foundation/options";
import { themeNamespaces } from "#tools/shopify/theme/preset/constants";
import type { ConfigResolver } from "#project/config";
import type { Directories } from "#types";

/**
 * Creates the options section of the theme namespace `name`: its directories as
 * `environments` resolves them, and the namespace kind the theme gives it.
 *
 * @throws When `name` names no theme namespace.
 */
export function createNamespaceOptionsSection(
  name: string,
): Section<
  { readonly dirs: Directories; readonly kind: string },
  ConfigResolver
> {
  const namespace = find(themeNamespaces, (theme) => theme.name === name);

  if (namespace === undefined) {
    throw new Error(`No Shopify theme namespace is named ${name}`);
  }

  return declareSection({
    async resolve(_input, config: ConfigResolver) {
      const registrations = await config.resolve("environments");

      const {
        dirs,
      } = find(registrations, (each) => each.name === name) ?? namespace;

      // @debt the kind is the one the theme states, even where the scope's preset or a metafile gives the namespace another
      return freeze({ dirs, kind: namespace.kind });
    },
  });
}
