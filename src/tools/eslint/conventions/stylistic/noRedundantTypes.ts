import { includes } from "@auaust/toolkit/array";

import { typeAwareFiles } from "#tools/eslint/constants";
import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";
import type { ReportDescriptor } from "#tools/eslint/types";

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

export default defineConvention({
  delegates: [
    delegateRule("@typescript-eslint/no-redundant-type-constituents", [], {
      name: "no-redundant-types",
      ignoreReport: isLiteralFromReference,
    }),
  ],
  files: typeAwareFiles,
  typeAware: true,
  severity: "info",
});
