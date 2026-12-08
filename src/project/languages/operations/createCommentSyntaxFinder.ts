import { map } from "@auaust/toolkit/array";

import type { LoadedConfig } from "#project/config";
import type { CommentSyntaxEntry } from "#project/languages/ports";
import type { File } from "#types";

/**
 * Finds the comment syntax of a file's language among the `languages.comments`
 * contributions active in the scope `config` resolves, the language being the
 * registered one whose extension the file takes.
 *
 * @throws From the returned finder, when the file is in no registered language
 * or its language declares no comment syntax there.
 */
export async function createCommentSyntaxFinder(
  config: LoadedConfig,
): Promise<(file: File) => CommentSyntaxEntry> {
  const { registry, languages } = config.context;

  const contributions = await registry.contributions(
    "languages.comments",
    config,
  );

  const syntaxes = new Map(
    map(contributions, ({ entry }) => [entry.name, entry] as const),
  );

  return (file: File) => {
    const language = languages.languageOf(file);

    if (language === undefined) {
      throw new Error(`${file} is in no registered language`);
    }

    const syntax = syntaxes.get(language.name);

    if (syntax === undefined) {
      throw new Error(
        `${file} is in ${language.name}, which declares no comment syntax`,
      );
    }

    return syntax;
  };
}
