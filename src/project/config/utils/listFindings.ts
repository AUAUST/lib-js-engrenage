import { filter, flatMap, some, toDeduplicatedBy } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";
import type {
  Finding as ExtensionFinding,
  Registry,
} from "@auaust/nexus/extensions";
import type { Finding as OptionFinding } from "@auaust/nexus/options";

import { definitionSlots } from "#batiment/definitions/constants";
import type { LanguageRegistry } from "#batiment/languages";
import type {
  ConfigFinding,
  ConfigResolver,
  Extension,
  LoadedConfig,
} from "#project/config/types";

/**
 * The findings of a config's registries, options, `copies` and packages'
 * definitions, each once; none on a slot the project takes nothing of.
 */
export function listFindings(
  registry: Registry<Extension, ConfigResolver>,
  languages: LanguageRegistry,
  {
    definitions,
    options,
    copies,
  }: {
    /**
     * Those on the structure definitions of listed packages.
     */
    definitions: readonly ExtensionFinding[];
    options: readonly OptionFinding[];
    copies: readonly LoadedConfig[];
  },
): readonly ConfigFinding[] {
  return toDeduplicatedBy<ConfigFinding>(
    [
      ...registry.findings,
      ...filter(definitions, (finding) => {
        return some(keys(definitionSlots), (slot) => {
          return (
            "place" in finding &&
            finding.place === slot &&
            some(registry.registered(slot), ({ extension }) => {
              return extension.name === finding.source;
            })
          );
        });
      }),
      ...languages.findings,
      ...options,
      ...flatMap(copies, ({ context }) => context.findings()),
    ],
    ({ key }) => key,
  );
}
