import { SymbolFlags, type Symbol, type TypeChecker } from "typescript";

/**
 * The export symbol of what `symbol` names, followed past its alias
 * when it is one.
 */
export function resolveExportedSymbol(
  checker: TypeChecker,
  symbol: Symbol,
): Symbol {
  return checker.getExportSymbolOfSymbol(
    (symbol.flags & SymbolFlags.Alias) === 0
      ? symbol
      : checker.getAliasedSymbol(symbol),
  );
}
