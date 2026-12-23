import type { Rule } from "eslint";

type SourceLiteral = Extract<
  Rule.Node,
  { type: "ImportDeclaration" }
>["source"];

/**
 * Creates the fix writing `specifier` in place of an import's `source`, in
 * the quotes it has.
 */
export function respellSource(
  source: SourceLiteral,
  specifier: string,
): Rule.ReportFixer {
  const quote = source.raw?.[0] ?? '"';

  return (fixer) => {
    return fixer.replaceText(source, `${quote}${specifier}${quote}`);
  };
}
