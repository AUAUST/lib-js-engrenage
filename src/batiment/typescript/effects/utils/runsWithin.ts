import type { Scope, SourceCode } from "eslint";

import { every, filter, some } from "@auaust/toolkit/array";
import { addIfAbsent } from "@auaust/toolkit/setlike";

import { accessOf } from "#batiment/typescript/effects/utils/accessOf.ts";
import type { SyntaxNode } from "#batiment/typescript/effects/types";

function bindingsOf(
  sourceCode: SourceCode,
  runner: SyntaxNode,
): Scope.Variable[] {
  if (
    (runner.type !== "FunctionDeclaration" &&
      runner.type !== "FunctionExpression" &&
      runner.type !== "ArrowFunctionExpression") ||
    runner.async ||
    runner.generator
  ) {
    return [];
  }

  const named = filter(sourceCode.getDeclaredVariables(runner), ({ defs }) => {
    return some(defs, ({ type, node }) => {
      return type === "FunctionName" && node === runner;
    });
  });

  const [declaration, declarator] = sourceCode.getAncestors(runner).slice(-2);

  return declaration?.type === "VariableDeclaration" &&
    declaration.kind === "const" &&
    declarator?.type === "VariableDeclarator" &&
    declarator.init === runner &&
    declarator.id.type === "Identifier"
    ? [...named, ...sourceCode.getDeclaredVariables(declarator)]
    : named;
}

/**
 * Whether `runner` runs only inside invocations of `owner`: it is `owner`, or
 * a synchronous local function every use of whose bindings is a direct call
 * that such a function runs.
 */
export function runsWithin({
  sourceCode,
  runner,
  owner,
  visiting = new Set(),
}: {
  sourceCode: SourceCode;
  runner: SyntaxNode | undefined;
  owner: SyntaxNode;
  visiting?: Set<SyntaxNode>;
}): boolean {
  if (runner === undefined) {
    return false;
  }

  if (runner === owner || !addIfAbsent(visiting, runner)) {
    return true;
  }

  // @debt a function passed to a callee that only calls it synchronously, such as an `Array.prototype.forEach` callback, counts as escaping its owner, so its reads of the owner's `let` still charge `observing`
  const bindings = bindingsOf(sourceCode, runner);

  return (
    bindings.length > 0 &&
    every(bindings, ({ references }) => {
      return every(references, (reference) => {
        if (reference.isWrite()) {
          return true;
        }

        const { identifier } = reference;

        if (identifier.type !== "Identifier") {
          return false;
        }

        const access = accessOf(
          sourceCode.getAncestors(identifier),
          identifier,
        );

        return (
          access?.invoked === true &&
          access.members.length === 0 &&
          runsWithin({
            sourceCode,
            runner: access.runner,
            owner,
            visiting,
          })
        );
      });
    })
  );
}
