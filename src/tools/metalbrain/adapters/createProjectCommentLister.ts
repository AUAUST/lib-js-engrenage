import { matchesGlob } from "node:path";

import { flatMap, map } from "@auaust/toolkit/array";

import { findFileExtension } from "#batiment/languages";
import { listLocationGlobs, type LoadedConfig } from "#project/config";
import { readSelectedLanguages } from "#project/environments";
import { readComments, type CommentSyntaxEntry } from "#project/languages";
import { listScopeConfigs } from "#project/workspaces";
import { listUnignoredFiles } from "#tools/git";
import type { CommentLister, SourceComment } from "#metalbrain/debt";
import type { File, Globs } from "#types";

async function collectSyntaxes(
  config: LoadedConfig,
): Promise<ReadonlyMap<string, CommentSyntaxEntry>> {
  const scopes = await listScopeConfigs(config);

  const contributions = await Promise.all(
    map(scopes, (scope) => {
      return scope.context.registry.contributions("languages.comments", scope);
    }),
  );

  const syntaxes = new Map<string, CommentSyntaxEntry>();

  for (const { entry } of contributions.flat()) {
    if (!syntaxes.has(entry.name)) {
      syntaxes.set(entry.name, entry);
    }
  }

  return syntaxes;
}

async function createSyntaxFinder(
  config: LoadedConfig,
): Promise<(file: File) => CommentSyntaxEntry | undefined> {
  const [selected, syntaxes] = await Promise.all([
    readSelectedLanguages(config),
    collectSyntaxes(config),
  ]);

  const languages = [...selected, ...config.context.languages.languages];

  // @debt repeats `LanguageRegistry.languageOf` over the extensions environments add, which no registry resolves (BL-61882c)
  return (file: File) => {
    let found: { name: string; extension: string } | undefined;

    for (const { name, extensions } of languages) {
      const extension = findFileExtension(file, extensions);

      if (
        extension !== undefined &&
        (found === undefined || extension.length > found.extension.length)
      ) {
        found = { name, extension };
      }
    }

    return found === undefined ? undefined : syntaxes.get(found.name);
  };
}

// @debt clones most of `listLintIgnoredGlobs` and `listScannedFiles`: no domain owns the files every check passes over (MI-781f2e)
async function listUncheckedGlobs(config: LoadedConfig): Promise<Globs> {
  const [
    resources,
    files,
  ] = await Promise.all([config.resolve("resources"), config.resolve("files")]);

  return [
    ...flatMap(resources.list({ committed: false }), ({ location }) => {
      return listLocationGlobs(location);
    }),
    ...files.generated,
    ...files.fixtures,
  ];
}

/**
 * Engrenage's comment lister for metalbrain's debt listing: the comments of each
 * file Git does not ignore under the project root, but uncommitted resources,
 * generated files and fixtures, read through the comment syntax its language has
 * in any scope; a file in no language or in one without comment syntax holds
 * none. A file's language is the one its longest extension belongs to, among the
 * registered extensions and those environments' language options add.
 */
export function createProjectCommentLister(
  config: LoadedConfig,
): CommentLister {
  return async () => {
    const { root, filesystem } = config.context;

    const [files, findSyntax, unchecked] = await Promise.all([
      listUnignoredFiles(root),
      createSyntaxFinder(config),
      listUncheckedGlobs(config),
    ]);

    const comments = await Promise.all(
      map(files, async (file): Promise<SourceComment[]> => {
        const syntax = findSyntax(file);

        if (
          syntax === undefined ||
          unchecked.some((glob) => matchesGlob(file, glob))
        ) {
          return [];
        }

        const content = await filesystem.read(file);

        if (content === undefined) {
          return [];
        }

        return map(readComments(content, syntax), (comment) => {
          return { file, ...comment };
        });
      }),
    );

    return comments.flat();
  };
}
