import { matchesGlob } from "node:path";

import { flat, flatMap, map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import type { HostFunctions } from "@auaust/metalbrain/config";

import { findFileExtension } from "#batiment/languages";
import { readComments, type CommentSyntax } from "#foundation/comments";
import { listLocationGlobs, type LoadedConfig } from "#project/config";
import { readSelectedLanguages } from "#project/environments";
import { listScopeConfigs } from "#project/workspaces";
import { listUnignoredFiles } from "#tools/git";
import type { File, Globs } from "#types";

type CommentLister = NonNullable<HostFunctions["listComments"]>;

type SourceComment = Awaited<ReturnType<CommentLister>>[number];

async function collectSyntaxes(
  config: LoadedConfig,
): Promise<ReadonlyMap<string, CommentSyntax>> {
  const scopes = await listScopeConfigs(config);

  const contributions = await awaitAll(
    map(scopes, (scope) => {
      return scope.context.registry.contributions("languages.comments", scope);
    }),
  );

  const syntaxes = new Map<string, CommentSyntax>();

  for (const { entry } of flat(contributions)) {
    if (!syntaxes.has(entry.name)) {
      syntaxes.set(entry.name, entry);
    }
  }

  return syntaxes;
}

async function createSyntaxFinder(
  config: LoadedConfig,
): Promise<(file: File) => CommentSyntax | undefined> {
  const [
    selected,
    syntaxes,
  ] = await awaitAll([readSelectedLanguages(config), collectSyntaxes(config)]);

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
  ] = await awaitAll([config.resolve("resources"), config.resolve("files")]);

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

    const [files, findSyntax, unchecked] = await awaitAll([
      listUnignoredFiles(root),
      createSyntaxFinder(config),
      listUncheckedGlobs(config),
    ]);

    const comments = await awaitAll(
      map(files, async (file): Promise<SourceComment[]> => {
        const syntax = findSyntax(file);

        if (
          syntax === undefined ||
          some(unchecked, (glob) => matchesGlob(file, glob))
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

    return flat(comments);
  };
}
