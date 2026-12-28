import type typescript from "typescript";

/**
 * What the analysis runs of the TypeScript compiler, received so that reading
 * the extension never loads it.
 */
export type SyntaxCompiler = Pick<
  typeof typescript,
  | "SymbolFlags"
  | "getJSDocTags"
  | "getTextOfJSDocComment"
  | "resolveModuleName"
  | "sys"
>;
