import { SymbolFlags, type Symbol, type TypeChecker } from "typescript";
import type { Rule, Scope, SourceCode } from "eslint";

import { typeNodeTypes, wrapperTypes } from "#tools/eslint/effects/constants";
import { chargeAccesses } from "#tools/eslint/effects/operations/chargeAccesses";
import { accessesOf } from "#tools/eslint/effects/utils/accessesOf";
import { accessOf } from "#tools/eslint/effects/utils/accessOf";
import { runnerOf } from "#tools/eslint/effects/utils/runnerOf";
import { staticKeyName } from "#tools/eslint/effects/utils/staticKeyName";
import { isTypeOnlyNode } from "#tools/eslint/utils/isTypeOnlyNode";
import type { createEffectRanker } from "#tools/eslint/effects/operations/createEffectRanker";
import type { HintedUnit } from "#tools/eslint/effects/types/HintedUnit";
import type { PendingCharge } from "#tools/eslint/effects/types/PendingCharge";
import type { SyntaxAccess } from "#tools/eslint/effects/types/SyntaxAccess";
import type { SyntaxNode } from "#tools/eslint/effects/types/SyntaxNode";

type ImportNode = Parameters<
  NonNullable<Rule.RuleListener["ImportDeclaration"]>
>[0];

type ImportExpressionNode = Parameters<
  NonNullable<Rule.RuleListener["ImportExpression"]>
>[0];

type VariableDeclaratorNode = Extract<
  SyntaxNode,
  { type: "VariableDeclarator" }
>;

function localName(pattern: SyntaxNode): string | undefined {
  if (pattern.type === "Identifier") {
    return pattern.name;
  }

  return pattern.type === "AssignmentPattern" &&
    pattern.left.type === "Identifier"
    ? pattern.left.name
    : undefined;
}

function bindingOf(local: string | undefined, members: readonly string[]) {
  return [...(local === undefined ? [] : [local]), ...members].join(".");
}

/**
 * Charges what each use of a module's exports costs, by the function or class
 * running it, passing it to `append`: an invocation or a read of a ranked member
 * path at its rank, and a callable export passed or stored without being invoked,
 * outside a type or a re-export, as a `pass` hint charging what invoking it costs.
 * `declaration` reads the bindings an import declaration names; `expression`
 * follows the module `import()` loads through its `await` into the binding or
 * member it reaches, a module it cannot follow passing every callable export.
 */
export function createImportCharger({
  sourceCode,
  checker,
  symbolOf,
  rankAccess,
  append,
}: {
  sourceCode: SourceCode;
  checker: TypeChecker;
  symbolOf(node: object): Symbol | undefined;
  rankAccess: ReturnType<typeof createEffectRanker>["rankAccess"];
  append(runner: SyntaxNode | undefined, pending: PendingCharge): void;
}) {
  function moduleOf(symbol: Symbol | undefined) {
    return symbol !== undefined && (symbol.flags & SymbolFlags.Alias) !== 0
      ? checker.getAliasedSymbol(symbol)
      : symbol;
  }

  function isCallable(symbol: Symbol | undefined): boolean {
    const resolved = moduleOf(symbol);

    if (resolved === undefined) {
      return false;
    }

    const type = checker.getTypeOfSymbol(resolved);

    return (
      type.getCallSignatures().length > 0 ||
      type.getConstructSignatures().length > 0
    );
  }

  function passOf({
    symbol,
    specifier,
    path,
    site,
    binding,
  }: {
    symbol: Symbol | undefined;
    specifier: string;
    path: readonly string[];
    site: SyntaxNode;
    binding: string;
  }): HintedUnit[] {
    const ancestors = sourceCode.getAncestors(site);

    if (
      ancestors.at(-1)?.type === "ExportSpecifier" ||
      ancestors.some(({ type }) => typeNodeTypes.has(type)) ||
      !isCallable(symbol)
    ) {
      return [];
    }

    const ranked = rankAccess(symbol, specifier, path, true);

    return ranked === undefined
      ? []
      : [
          {
            ...ranked,
            binding,
            hint: "pass",
          },
        ];
  }

  function chargeBinding({
    specifier,
    accesses,
    symbol,
    name,
    local,
  }: {
    specifier: string;
    accesses: Iterable<SyntaxAccess>;
    symbol: Symbol | undefined;
    name: string;
    local: string;
  }) {
    chargeAccesses(accesses, append, (members, invoked, site) => {
      if (!invoked && members.length === 0) {
        return passOf({
          symbol,
          specifier,
          path: [name],
          site,
          binding: local,
        });
      }

      const ranked = rankAccess(symbol, specifier, [name, ...members], invoked);

      return ranked === undefined
        ? []
        : [
            {
              ...ranked,
              binding: invoked ? local : bindingOf(local, members),
              hint: undefined,
            },
          ];
    });
  }

  function chargeNamespace({
    specifier,
    accesses,
    module,
    local,
  }: {
    specifier: string;
    accesses: Iterable<SyntaxAccess>;
    module: Symbol | undefined;
    local: string | undefined;
  }) {
    chargeAccesses(accesses, append, (members, invoked, site) => {
      const [member] = members;

      if (module === undefined) {
        return [];
      }

      if (member === undefined) {
        return invoked
          ? []
          : checker.getExportsOfModule(module).flatMap((exported) => {
              return passOf({
                symbol: exported,
                specifier,
                path: [exported.name],
                site,
                binding: bindingOf(local, [exported.name]),
              });
            });
      }

      const exported = checker.tryGetMemberInModuleExports(member, module);

      if (!invoked && members.length === 1) {
        return passOf({
          symbol: exported,
          specifier,
          path: [member],
          site,
          binding: bindingOf(local, [member]),
        });
      }

      // @debt a read takes the rank of a member key alone, so reading a ranked method through a namespace import without calling it (`fs.existsSync`) charges what calling it does
      const ranked = rankAccess(exported, specifier, members, invoked);

      return ranked === undefined
        ? []
        : [
            {
              ...ranked,
              binding: bindingOf(local, invoked ? [member] : members),
              hint: undefined,
            },
          ];
    });
  }

  function declaration(node: ImportNode) {
    const specifier = String(node.source.value);

    for (const imported of node.specifiers) {
      if (isTypeOnlyNode(imported)) {
        continue;
      }

      const local = imported.local.name;
      const symbol = symbolOf(imported.local);

      const accesses = accessesOf(
        sourceCode,
        sourceCode.getDeclaredVariables(imported),
      );

      if (imported.type === "ImportNamespaceSpecifier") {
        chargeNamespace({
          specifier,
          accesses,
          module: moduleOf(symbol),
          local,
        });

        continue;
      }

      chargeBinding({
        specifier,
        accesses,
        symbol,
        local,
        name: imported.type === "ImportDefaultSpecifier"
          ? "default"
          : imported.imported.type === "Identifier"
            ? imported.imported.name
            : String(imported.imported.value),
      });
    }
  }

  function variablesNamed(
    declarator: VariableDeclaratorNode,
    name: string,
  ): Scope.Variable[] {
    return sourceCode.getDeclaredVariables(declarator).filter((variable) => {
      return variable.name === name;
    });
  }

  function chargeDeclarator(
    declarator: VariableDeclaratorNode,
    module: Symbol,
    specifier: string,
    escape: (site: SyntaxNode) => SyntaxAccess,
  ) {
    const { id } = declarator;

    if (id.type === "Identifier") {
      return void chargeNamespace({
        specifier,
        accesses: accessesOf(sourceCode, variablesNamed(declarator, id.name)),
        module,
        local: id.name,
      });
    }

    if (id.type !== "ObjectPattern") {
      return void chargeNamespace({
        specifier,
        accesses: [escape(id)],
        module,
        local: undefined,
      });
    }

    for (const property of id.properties) {
      const name = property.type === "Property"
        ? staticKeyName(property)
        : undefined;

      const local = property.type === "RestElement"
        ? localName(property.argument)
        : localName(property.value);

      if (local === undefined) {
        chargeNamespace({
          specifier,
          accesses: [escape(property)],
          module,
          local: undefined,
        });

        continue;
      }

      const accesses = accessesOf(
        sourceCode,
        variablesNamed(declarator, local),
      );

      if (property.type === "RestElement") {
        chargeNamespace({
          specifier,
          accesses,
          module,
          local,
        });

        continue;
      }

      if (name === undefined) {
        chargeNamespace({
          specifier,
          accesses: [escape(property)],
          module,
          local: undefined,
        });

        continue;
      }

      chargeBinding({
        specifier,
        accesses,
        symbol: checker.tryGetMemberInModuleExports(name, module),
        name,
        local,
      });
    }
  }

  function expression(
    node: ImportExpressionNode,
    module: Symbol,
    specifier: string,
  ) {
    const ancestors = sourceCode.getAncestors(node);
    const runner = runnerOf([...ancestors, node]);

    function escape(site: SyntaxNode): SyntaxAccess {
      return {
        site,
        members: [],
        invoked: false,
        runner,
      };
    }

    let index = ancestors.length - 1;
    let awaited = false;
    let value: SyntaxNode = node;

    for (let ancestor = ancestors[index]; ancestor !== undefined;) {
      if (!awaited && ancestor.type === "AwaitExpression") {
        awaited = true;
      } else if (!wrapperTypes.has(ancestor.type)) {
        break;
      }

      value = ancestor;
      index -= 1;
      ancestor = ancestors[index];
    }

    // @debt a module reached through `.then`, or a destructured namespace import, is not followed, so every callable export is hinted as passed instead of charging the members its callback uses
    if (!awaited) {
      return void chargeNamespace({
        specifier,
        accesses: [escape(node)],
        module,
        local: undefined,
      });
    }

    const parent = ancestors[index];

    if (parent?.type === "VariableDeclarator" && parent.init === value) {
      return void chargeDeclarator(parent, module, specifier, escape);
    }

    const access = accessOf(ancestors.slice(0, index + 1), value);

    chargeNamespace({
      specifier,
      accesses: access === undefined ? [] : [access],
      module,
      local: undefined,
    });
  }

  return { declaration, expression };
}
