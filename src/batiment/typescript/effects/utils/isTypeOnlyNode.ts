// @debt twin of `tools/eslint`'s helper until one definition reading a module's imports serves both (AUAUST/lib-js-engrenage#1341 › Decision 9)
export function isTypeOnlyNode(node: object): boolean {
  return (
    ("exportKind" in node && node.exportKind === "type") ||
    ("importKind" in node && node.importKind === "type")
  );
}
