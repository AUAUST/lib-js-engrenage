import { flatMap, toDeduplicatedBy } from "@auaust/toolkit/array";
import type { Registry } from "@auaust/nexus/extensions";
import type { Finding as OptionFinding } from "@auaust/nexus/options";

import type { LanguageRegistry } from "#batiment/languages";
import type {
  ConfigFinding,
  ConfigResolver,
  Extension,
  LoadedConfig,
} from "#project/config/types";

/**
 * The findings of both registries of a config, those on its `options` and those
 * of its `copies`, each once.
 */
export function listFindings(
  registry: Registry<Extension, ConfigResolver>,
  languages: LanguageRegistry,
  options: readonly OptionFinding[],
  copies: readonly LoadedConfig[],
): readonly ConfigFinding[] {
  return toDeduplicatedBy<ConfigFinding>(
    [
      ...registry.findings,
      ...languages.findings,
      ...options,
      ...flatMap(copies, ({ context }) => context.findings()),
    ],
    ({ key }) => key,
  );
}
