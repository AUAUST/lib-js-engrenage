import { flatMap, toDeduplicatedBy } from "@auaust/toolkit/array";
import type { Finding, Registry } from "@auaust/nexus/extensions";

import type { LanguageRegistry } from "#batiment/languages";
import type {
  ConfigResolver,
  Extension,
  LoadedConfig,
} from "#project/config/types";

/**
 * The findings of both registries of a config and of its `copies`, each once.
 */
export function listFindings(
  registry: Registry<Extension, ConfigResolver>,
  languages: LanguageRegistry,
  copies: readonly LoadedConfig[],
): readonly Finding[] {
  return toDeduplicatedBy(
    [
      ...registry.findings,
      ...languages.findings,
      ...flatMap(copies, ({ context }) => context.findings()),
    ],
    ({ key }) => key,
  );
}
