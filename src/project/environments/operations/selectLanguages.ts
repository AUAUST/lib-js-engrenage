import { freeze, isString } from "@auaust/toolkit";
import { map, toDeduplicated } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { keys } from "@auaust/toolkit/object";

import type { LanguageChoice } from "#batiment/environments";
import type { LanguageEntry } from "#batiment/languages";
import type { ConfigResolver } from "#project/config";
import type { EnvironmentLanguage } from "#project/environments/types";

async function configureExtensions(
  language: LanguageEntry,
  options: Readonly<Record<string, unknown>>,
  subject: string,
): Promise<readonly string[]> {
  if (language.configure === undefined) {
    if (keys(options).length > 0) {
      throw new Error(
        `${subject} selects the language ${language.name} with options, which it takes none of`,
      );
    }

    return language.extensions;
  }

  const configure = await language.configure();

  return toDeduplicated([...language.extensions, ...configure(options)]);
}

/**
 * Resolves the languages `subject` selects against the config's language registry,
 * each with the extensions its options give.
 *
 * @throws When a choice names a language no registered extension contributes, or
 * holds options the language rejects.
 */
export async function selectLanguages(
  config: ConfigResolver,
  choices: readonly LanguageChoice[],
  subject: string,
): Promise<readonly EnvironmentLanguage[]> {
  const selected = await awaitAll(
    map(choices, async (choice) => {
      const {
        name,
        options = {},
      } = isString(choice) ? { name: choice } : choice;

      const language = config.context.languages.get(name);

      if (language === undefined) {
        throw new Error(
          `${subject} selects the language ${name}, which no registered extension contributes`,
        );
      }

      return freeze({
        ...language,
        extensions: await configureExtensions(language, options, subject),
        options,
      });
    }),
  );

  return freeze(selected);
}
