import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import type { Rule, SourceCode } from "eslint";

import { filter, find, includes, join, map } from "@auaust/toolkit/array";
import { getOrSet } from "@auaust/toolkit/maplike";
import { addIfAbsent } from "@auaust/toolkit/setlike";
import { split } from "@auaust/toolkit/string";

import { readDocTag, type TagDeclaration } from "#project/docs";
import { findJsdocBlock } from "#tools/eslint/defaults/utils/findJsdocBlock.ts";
import { isJsdocBlock } from "#tools/eslint/defaults/utils/isJsdocBlock.ts";
import { readDocumentedSignature } from "#tools/eslint/defaults/utils/readDocumentedSignature.ts";
import { readJsdocBlock } from "#tools/eslint/defaults/utils/readJsdocBlock.ts";
import { readOverload } from "#tools/eslint/defaults/utils/readOverload.ts";
import { createRuleMeta } from "#tools/eslint/utils/createRuleMeta.ts";
import type { JsdocTag } from "#foundation/jsdoc";
import type { RuleFacts, SourceComment } from "#tools/eslint/defaults/types";
import type { RuleModule } from "#tools/eslint/types";

type Range = readonly [start: number, end: number];

interface Documented {
  readonly parameters: Set<string>;
  readonly typeParameters: Set<string>;
  open: boolean;
}

interface OverloadGroup {
  readonly signatures: TSESTree.Node[];
  implementation?: TSESTree.Node;
}

const documentedSelector = join(
  [
    AST_NODE_TYPES.FunctionDeclaration,
    AST_NODE_TYPES.TSDeclareFunction,
    AST_NODE_TYPES.FunctionExpression,
    AST_NODE_TYPES.ArrowFunctionExpression,
    AST_NODE_TYPES.TSEmptyBodyFunctionExpression,
    AST_NODE_TYPES.TSMethodSignature,
    AST_NODE_TYPES.TSCallSignatureDeclaration,
    AST_NODE_TYPES.TSConstructSignatureDeclaration,
    AST_NODE_TYPES.TSFunctionType,
    AST_NODE_TYPES.ClassDeclaration,
    AST_NODE_TYPES.TSInterfaceDeclaration,
    AST_NODE_TYPES.TSTypeAliasDeclaration,
  ],
  ", ",
);

const messages = {
  invalid: "{{message}}",
  duplicate: "@{{name}} appears more than once in this block, but its declaration is not `multiple`.",
  excluded: "@{{name}} cannot appear in the same block as @{{other}}.",
  unknownSubject: "@{{name}} names `{{subject}}`, which is no {{kind}} of the documented declaration.",
  exportScope: "@{{name}} states one fact about the export: write it on the first documented overload only.",
  implementation: "Document the overload signatures instead: consumers never see the block on the implementation of an overloaded function.",
};

/**
 * Collects, from each declaration visited, what its block documents and the
 * overloads it belongs to.
 */
function createCollector(sourceCode: SourceCode) {
  const documented = new Map<SourceComment, Documented>();
  const groups = new Map<string, OverloadGroup>();
  const blocks = new Map<TSESTree.Node, SourceComment>();

  function document(
    block: SourceComment,
    parameters: readonly string[] | undefined,
    typeParameters: readonly string[],
  ) {
    const entry: Documented = getOrSet(documented, block, () => {
      return {
        parameters: new Set(),
        typeParameters: new Set(),
        open: false,
      };
    });

    entry.open ||= parameters === undefined;

    for (const name of parameters ?? []) {
      entry.parameters.add(name);
    }

    for (const name of typeParameters) {
      entry.typeParameters.add(name);
    }
  }

  function group(holder: TSESTree.Node) {
    const overload = readOverload(holder);

    if (overload === undefined) {
      return;
    }

    const groupKey = `${join(holder.parent?.range, ":")} ${overload.key}`;

    const found = getOrSet(groups, groupKey, () => {
      return { signatures: [] };
    });

    if (overload.implementation) {
      found.implementation = holder;
    } else {
      found.signatures.push(holder);
    }
  }

  function visit(node: TSESTree.Node) {
    const signature = readDocumentedSignature(node);

    if (signature === undefined) {
      return;
    }

    const { holder, parameters, typeParameters } = signature;

    const block = findJsdocBlock(sourceCode, holder);

    if (block !== undefined) {
      blocks.set(holder, block);
      document(block, parameters, typeParameters);
    }

    group(holder);
  }

  return {
    visit,
    documented,
    groups,
    blocks,
  };
}

function createChecker(
  context: Rule.RuleContext,
  declarations: readonly TagDeclaration[],
) {
  const { sourceCode } = context;

  const byName = new Map(map(declarations, (tag) => [tag.name, tag] as const));
  const { visit, documented, groups, blocks } = createCollector(sourceCode);

  function report(
    range: Range,
    messageId: keyof typeof messages,
    data: Record<string, string> = {},
  ) {
    context.report({
      loc: {
        start: sourceCode.getLocFromIndex(range[0]),
        end: sourceCode.getLocFromIndex(range[1]),
      },
      messageId,
      data,
    });
  }

  function checkSubject(
    tag: JsdocTag,
    subject: string,
    { subject: kind }: TagDeclaration,
    block: SourceComment,
  ) {
    if (kind !== "parameter" && kind !== "typeParameter") {
      return;
    }

    const entry = documented.get(block);

    if (kind === "parameter" && entry?.open === true) {
      return;
    }

    const names = kind === "parameter"
      ? entry?.parameters
      : entry?.typeParameters;

    const [root = subject] = split(subject, ".", 1);

    if (names?.has(root.replace(/\[\]$/, "")) !== true) {
      report(tag.range, "unknownSubject", {
        name: tag.name,
        subject,
        kind: kind === "parameter" ? "parameter" : "type parameter",
      });
    }
  }

  function findExcluded(
    tags: readonly JsdocTag[],
    tag: JsdocTag,
    declaration: TagDeclaration,
  ) {
    const excludes = declaration.excludes ?? [];

    return find(tags, ({ name }) => {
      return (
        name !== tag.name &&
        (includes(excludes, name) ||
          includes(byName.get(name)?.excludes, tag.name) === true)
      );
    });
  }

  function checkBlock(block: SourceComment) {
    const { tags } = readJsdocBlock(sourceCode, block);

    const seen = new Set<string>();

    for (const [index, tag] of tags.entries()) {
      const read = readDocTag(declarations, tag);

      if (!read.ok) {
        report(tag.range, "invalid", { message: read.message });

        continue;
      }

      if (!addIfAbsent(seen, tag.name) && read.declaration.multiple !== true) {
        report(tag.range, "duplicate", { name: tag.name });
      }

      const excluded = findExcluded(
        tags.slice(0, index),
        tag,
        read.declaration,
      );

      if (excluded !== undefined) {
        report(tag.range, "excluded", { name: tag.name, other: excluded.name });
      }

      if (read.tag.subject !== undefined) {
        checkSubject(tag, read.tag.subject, read.declaration, block);
      }
    }
  }

  function checkOverloads({ signatures, implementation }: OverloadGroup) {
    const implementationBlock = implementation === undefined
      ? undefined
      : blocks.get(implementation);

    if (signatures.length > 0 && implementationBlock !== undefined) {
      report(
        readJsdocBlock(sourceCode, implementationBlock).range,
        "implementation",
      );
    }

    const documentedBlocks = filter(
      map(signatures, (signature) => {
        return blocks.get(signature);
      }),
      (block) => block !== undefined,
    );

    for (const block of documentedBlocks.slice(1)) {
      for (const tag of readJsdocBlock(sourceCode, block).tags) {
        if (byName.get(tag.name)?.scope === "export") {
          report(tag.range, "exportScope", { name: tag.name });
        }
      }
    }
  }

  function finish() {
    for (const comment of sourceCode.getAllComments()) {
      if (isJsdocBlock(comment)) {
        checkBlock(comment);
      }
    }

    for (const found of groups.values()) {
      checkOverloads(found);
    }
  }

  return { visit, finish };
}

export function docTags({ docs }: RuleFacts): RuleModule {
  return {
    meta: createRuleMeta({
      description: "Doc tags are declared, well formed, used once unless `multiple`, never alongside a tag they exclude, and name the documented declaration's parameters.",
      messages,
    }),
    create(context) {
      const { visit, finish } = createChecker(context, docs.tags);

      return {
        [documentedSelector](node: Rule.Node) {
          // @debt ESLint types its AST as ESTree, without the TypeScript nodes the parser produces
          visit(node as unknown as TSESTree.Node);
        },
        "Program:exit"() {
          finish();
        },
      };
    },
  };
}
