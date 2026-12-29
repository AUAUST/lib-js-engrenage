import type {
  BinCmdOperator,
  createSourceIndex,
  ErrorCode,
  LangVariant,
  parse,
  ParseError,
  RedirOperator,
  ShSyntaxError,
} from "sh-syntax/sync";

/**
 * What `sh-syntax/sync` exports to parse a script and place its nodes in it.
 */
export interface ShellParser {
  readonly parse: typeof parse;
  readonly ParseError: typeof ParseError;
  readonly ShSyntaxError: typeof ShSyntaxError;
  readonly ErrorCode: typeof ErrorCode;
  readonly LangVariant: typeof LangVariant;
  readonly BinCmdOperator: typeof BinCmdOperator;
  readonly RedirOperator: typeof RedirOperator;
  readonly createSourceIndex: typeof createSourceIndex;
}
