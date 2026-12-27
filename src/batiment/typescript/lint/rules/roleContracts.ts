import { basename, dirname, matchesGlob, posix } from "node:path";

import type { Rule } from "eslint";

import {
  find,
  flat,
  flatJoin,
  flatMap,
  join,
  map,
  some,
} from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

import { indexRoleName } from "#batiment/roles/constants";
import { listNamedFileRoles, type StructureNode } from "#batiment/structure";
import { toProjectPath } from "#batiment/typescript/lint/utils/toProjectPath.ts";
import { defineStructureRule } from "#batiment/typescript/utils/defineStructureRule.ts";
import type { LintHost } from "#batiment/typescript/lint/ports";
import type { Directory } from "#types";

function findNode(
  node: StructureNode,
  path: Directory,
): StructureNode | undefined {
  if (node.path === path) {
    return node;
  }

  return find(
    map(node.children, (child) => {
      return findNode(child, path);
    }),
    (found) => {
      return found !== undefined;
    },
  );
}

export function roleContracts({ entities, root }: LintHost): Rule.RuleModule {
  return defineStructureRule({
    entities,
    description: "A file in a role directory follows the role's nesting, categories and accepted files; a strict role holds at its root only the files its nested roles name.",
    messages: {
      nesting: "The role {{role}} allows {{depth}} levels of directories; move this file up.",
      category: "The role {{role}} sorts its modules into category directories; move this file into one.",
      accepts: "The role {{role}} accepts only {{accepts}}; move this file out.",
      strict: "The strict role {{role}} accepts at its root only {{accepts}}; rename this file or move it into a nested role's directory.",
    },
    create(context, { kind, role, contract, path, fileRole }) {
      if (kind !== "role" || role === undefined || contract === undefined) {
        return {};
      }

      const structure = entities.structureOf(context.filename);

      const relativePath = posix.relative(
        path,
        toProjectPath(root, context.filename),
      );

      const file = basename(relativePath);
      const isIndex = fileRole === indexRoleName;

      const depth = dirname(relativePath) === "."
        ? 0
        : split(relativePath, "/").length - 1;

      const allowed = contract.nesting === "any"
        ? Infinity
        : contract.nesting + (contract.categories === true ? 1 : 0);

      return {
        Program(program) {
          if (depth > allowed) {
            context.report({
              node: program,
              messageId: "nesting",
              data: { role, depth: String(allowed) },
            });
          } else if (
            contract.categories === true &&
            depth === 0 &&
            (!isIndex || contract.index === false)
          ) {
            context.report({
              node: program,
              messageId: "category",
              data: { role },
            });
          } else if (!isIndex && contract.strict && depth === 0) {
            const owner = structure === undefined
              ? undefined
              : findNode(structure.root, path);

            const accepted = flatMap(
              listNamedFileRoles(
                contract.roles ?? [],
                (name) => {
                  return structure?.roles[name]?.contract;
                },
                owner?.fileNames,
              ),
              ({ globs }) => globs,
            );

            context.report({
              node: program,
              messageId: "strict",
              data: {
                role,
                accepts: accepted.length === 0
                  ? "no file"
                  : join(accepted, ", "),
              },
            });
          } else if (
            !isIndex &&
            contract.accepts !== undefined &&
            !some(flat([contract.accepts]), (glob) => matchesGlob(file, glob))
          ) {
            context.report({
              node: program,
              messageId: "accepts",
              data: {
                role,
                accepts: flatJoin(contract.accepts, ", "),
              },
            });
          }
        },
      };
    },
  });
}
