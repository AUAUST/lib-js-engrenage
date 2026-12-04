// @barrel types
export type * from "#foundation/shell/types";
// @end

// @barrel errors
export { ShellSyntaxError } from "#foundation/shell/errors/ShellSyntaxError.ts";
// @end

// @barrel operations
export { parseShell } from "#foundation/shell/operations/parseShell.ts";
// @end

export { quoteShellWord } from "#foundation/shell/utils/quoteShellWord.ts";
export { readShellLiteral } from "#foundation/shell/utils/readShellLiteral.ts";
export { readShellProgram } from "#foundation/shell/utils/readShellProgram.ts";
export { readShellText } from "#foundation/shell/utils/readShellText.ts";
