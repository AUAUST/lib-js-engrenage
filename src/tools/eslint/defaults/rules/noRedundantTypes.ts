import { includes } from "@auaust/toolkit/array";

import { replaceRule } from "#tools/eslint/defaults/utils/replaceRule.ts";
import type { ReportDescriptor } from "#tools/eslint/defaults/types";

const inlineLiteralNodeTypes: readonly string[] = [
  "TSLiteralType",
  "TSTemplateLiteralType",
];

function isLiteralFromReference(descriptor: ReportDescriptor): boolean {
  return (
    "messageId" in descriptor &&
    descriptor.messageId === "literalOverridden" &&
    "node" in descriptor &&
    !includes(inlineLiteralNodeTypes, descriptor.node.type)
  );
}

export const noRedundantTypes = replaceRule(
  "@typescript-eslint/no-redundant-type-constituents",
  [],
  { typeAware: true, ignoreReport: isLiteralFromReference },
);
