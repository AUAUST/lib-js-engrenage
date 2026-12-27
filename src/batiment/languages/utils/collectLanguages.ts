import { collectExtensions } from "@auaust/nexus/extensions";
import { map, toDeduplicated } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import { languagesExtension } from "#batiment/languages/adapters/languagesExtension.ts";
import { findFileExtension } from "#batiment/languages/utils/findFileExtension.ts";
import type { LanguageRegistry } from "#batiment/languages/apis";
import type {
  LanguageEntry,
  LanguageExtension,
} from "#batiment/languages/ports";
import type { File } from "#types";

/**
 * Collects the languages and member fields `extensions` contribute, each extension
 * once however often it is listed.
 *
 * @throws When the extensions are invalid: two share a name, two languages or two
 * fields of one member kind share a name, an entry fails its slot's validation
 * or an extension contributes to a slot none owns.
 */
export function collectLanguages(
  extensions: readonly LanguageExtension[],
): LanguageRegistry {
  const registry = collectExtensions<LanguageExtension>(
    toDeduplicated([languagesExtension, ...extensions]),
    {
      isActive: () => true,
    },
  );

  const languages = freeze(
    map(registry.registered("languages"), ({ entry }) => entry),
  );

  const byName = new Map(
    map(languages, (entry) => [entry.name, entry] as const),
  );

  function get(name: string): LanguageEntry | undefined {
    return byName.get(name);
  }

  function languageOf(file: File): LanguageEntry | undefined {
    let found: { language: LanguageEntry; extension: string } | undefined;

    for (const language of languages) {
      const extension = findFileExtension(file, language.extensions);

      if (
        extension !== undefined &&
        (found === undefined || extension.length > found.extension.length)
      ) {
        found = { language, extension };
      }
    }

    return found?.language;
  }

  return freeze({
    languages,
    fields: registry.registered("fields"),
    findings: registry.findings,
    get,
    languageOf,
  });
}
