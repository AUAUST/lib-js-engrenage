import {
  createSourceFile,
  getLeadingCommentRanges,
  isFunctionDeclaration,
  ScriptTarget,
  type Statement,
} from "typescript";

import { freeze } from "@auaust/toolkit";
import { filter, flatMap, last, map } from "@auaust/toolkit/array";
import { getOrSet } from "@auaust/toolkit/maplike";

import { isJsdocComment, parseJsdoc } from "#foundation/jsdoc";
import { declareSection } from "#foundation/options";
import {
  readDocTag,
  type Declarations,
  type DocSignature,
  type DocTag,
  type SourceDeclaration,
  type TagDeclaration,
} from "#project/docs";
import { listLocals } from "#tools/typescript/operations/listLocals.ts";
import { listExportedLocals } from "#tools/typescript/utils/listExportedLocals.ts";
import type { ConfigResolver } from "#project/config";
import type { LocalDeclaration } from "#tools/typescript/types";
import type { File } from "#types";

interface DocumentedBlock {
  readonly signature: DocSignature;
  readonly exported: readonly DocTag[];
}

function readBlock(
  file: File,
  text: string,
  statement: Statement,
  tags: readonly TagDeclaration[],
): DocumentedBlock[] {
  const comment = last(
    filter(
      getLeadingCommentRanges(text, statement.pos) ?? [],
      ({ pos, end }) => {
        return isJsdocComment(text.slice(pos, end));
      },
    ),
  );

  if (comment === undefined) {
    return [];
  }

  const block = parseJsdoc(text.slice(comment.pos, comment.end), comment.pos);

  const signature: DocTag[] = [];
  const exported: DocTag[] = [];

  for (const tag of block.tags) {
    const read = readDocTag(tags, tag);

    if (!read.ok) {
      throw new Error(`\`${file}\`: \`@${tag.name}\` ${read.message}`);
    }

    (read.declaration.scope === "export" ? exported : signature).push(read.tag);
  }

  return [
    {
      signature: { description: block.description, tags: signature },
      exported,
    },
  ];
}

function signaturesOf({ kind, statements }: LocalDeclaration): Statement[] {
  return kind === "function" && statements.length > 1
    ? filter(statements, (statement) => {
        return isFunctionDeclaration(statement) && statement.body === undefined;
      })
    : statements;
}

function readDeclarations(
  file: File,
  text: string,
  tags: readonly TagDeclaration[],
): SourceDeclaration[] {
  const source = createSourceFile(file, text, ScriptTarget.Latest, true);

  const locals = listLocals(source.statements);

  return flatMap(source.statements, (statement) => {
    return map(listExportedLocals(statement, locals), ([name, local]) => {
      const blocks = flatMap(signaturesOf(local), (signature) => {
        return readBlock(file, text, signature, tags);
      });

      return {
        name,
        kind: local.kind,
        tags: blocks[0]?.exported ?? [],
        signatures: map(blocks, ({ signature }) => signature),
      };
    });
  });
}

export const declarationsSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<Declarations> {
    const { tags } = await config.resolve("docs");

    const { filesystem } = config.context;

    const cache = new Map<File, Promise<readonly SourceDeclaration[]>>();

    async function read(file: File): Promise<readonly SourceDeclaration[]> {
      const text = await filesystem.read(file);

      if (text === undefined) {
        throw new Error(
          `Cannot read the declarations of \`${file}\`: the file does not exist`,
        );
      }

      return freeze(readDeclarations(file, text, tags));
    }

    function of(file: File): Promise<readonly SourceDeclaration[]> {
      const declarations = getOrSet(cache, file, () => read(file));

      return declarations;
    }

    return freeze({ of });
  },
});
