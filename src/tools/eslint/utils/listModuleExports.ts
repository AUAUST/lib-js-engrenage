import {
  getNameOfDeclaration,
  SymbolFlags,
  type Node,
  type Symbol,
  type TypeChecker,
} from "typescript";
import type { TSESTree } from "@typescript-eslint/types";

import type { ModuleExport } from "#tools/eslint/types/ModuleExport";

/**
 * The exports of the module `file` whose `root` declares them, re-exports of
 * other modules' symbols left out.
 */
export function listModuleExports(
  checker: TypeChecker,
  root: TSESTree.Program,
  file: Node,
): ModuleExport[] {
  function resolve(symbol: Symbol): Symbol {
    return checker.getExportSymbolOfSymbol(
      (symbol.flags & SymbolFlags.Alias) === 0
        ? symbol
        : checker.getAliasedSymbol(symbol),
    );
  }

  function statementsOf(symbol: Symbol): TSESTree.ProgramStatement[] {
    return (symbol.declarations ?? []).flatMap((declaration) => {
      if (declaration.getSourceFile() !== file) {
        return [];
      }

      const [start, end] = [declaration.getStart(), declaration.end];

      return root.body.filter(({ range }) => {
        return range[0] <= start && end <= range[1];
      });
    });
  }

  const module = checker.getSymbolAtLocation(file);

  const exported = module === undefined
    ? []
    : checker.getExportsOfModule(module);

  const found: ModuleExport[] = [];

  for (const symbol of exported) {
    const target = resolve(symbol);
    const statements = statementsOf(target);
    const [declaration] = symbol.declarations ?? [];

    if (statements.length === 0 || declaration === undefined) {
      continue;
    }

    const name = getNameOfDeclaration(declaration) ?? declaration;

    found.push({
      name: symbol.name,
      symbol: target,
      start: name.getStart(),
      end: name.end,
      statements,
    });
  }

  return found;
}
