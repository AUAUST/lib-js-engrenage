import { flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { syncBlocks, type BlockFillers } from "#foundation/blocks";
import { loadLazy } from "#foundation/modules";
import { describeThrown } from "#foundation/thrown";
import { createCommentSyntaxFinder } from "#project/languages";
import { toBlockSyntax } from "#project/sync/utils/toBlockSyntax.ts";
import type { DirectiveDeclaration, LoadedConfig } from "#project/config";
import type { File } from "#types";

/**
 * Fills the blocks of every directive in the files the directives declare, their
 * markers written in the comment syntax of each file's language, skipping the
 * line markers extensions own.
 *
 * @throws {Error} A file is in no registered language or one declaring no comment
 * syntax, or holds an unknown marker or a directive that does not declare it.
 */
export async function syncDirectiveBlocks(config: LoadedConfig) {
  const { filesystem, registry } = config.context;

  const directives = registry.list("directives");

  const known = new Set(map(registry.list("markers"), ({ key }) => key));

  const [findCommentSyntax, listed] = await awaitAll([
    createCommentSyntaxFinder(config),
    awaitAll(
      map(directives, async ({ declaration }) => {
        return new Set<File>(await declaration.files(config));
      }),
    ),
  ]);

  const files = new Set(
    flatMap(listed, (set) => {
      return [...set];
    }),
  );

  function fillersOf(file: File): BlockFillers {
    const fillers: BlockFillers = {};

    for (const [
      index,
      { key: name, declaration, owner },
    ] of directives.entries()) {
      fillers[name] = listed[index]?.has(file)
        ? createFiller(declaration, file)
        : () => {
            throw new Error(
              `@${name} fills only the files ${owner.name} declares for it`,
            );
          };
    }

    return fillers;
  }

  function createFiller(declaration: DirectiveDeclaration, file: File) {
    return async (...args: string[]) => {
      const fill = await loadLazy(declaration);

      return fill({
        args,
        file,
        config,
      });
    };
  }

  await awaitAll(
    map([...files], async (file) => {
      const content = await filesystem.read(file);

      if (content === undefined) {
        return;
      }

      const syntax = toBlockSyntax(findCommentSyntax(file));

      let synced: string;

      try {
        synced = await syncBlocks(content, syntax, fillersOf(file), {
          known,
        });
      } catch (error) {
        const message = describeThrown(error);

        throw new Error(`${file}: ${message}`, { cause: error });
      }

      await filesystem.write(file, synced);
    }),
  );
}
