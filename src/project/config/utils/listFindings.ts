import { flatMap, toDeduplicatedBy } from "@auaust/toolkit/array";
import type {
  Finding as ExtensionFinding,
  Registry,
} from "@auaust/nexus/extensions";
import type { Finding as OptionFinding } from "@auaust/nexus/options";

import { listTakenFindings } from "#project/config/utils/listTakenFindings.ts";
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
      ...listTakenFindings(registry, definitions),
      ...languages.findings,
      ...options,
      ...flatMap(copies, ({ context }) => context.findings()),
    ],
    ({ key }) => key,
  );
}
