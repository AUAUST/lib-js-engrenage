import { compileFunction } from "node:vm";

import type { Rule } from "eslint";

import { camel, isNotString, iterable, pascal } from "@auaust/toolkit";
import { includes, join } from "@auaust/toolkit/array";
import { split, toLowerCase } from "@auaust/toolkit/string";

import { findReportedNode } from "#tools/eslint/defaults/utils/findReportedNode.ts";
import { renameVariable } from "#tools/eslint/defaults/utils/renameVariable.ts";
import { replaceRule } from "#tools/eslint/defaults/utils/replaceRule.ts";
import type { ReportDescriptor } from "#tools/eslint/defaults/types";

const formatMessages = ["doesNotMatchFormat", "doesNotMatchFormatTrimmed"];

function convertName(name: string, formats: readonly string[]) {
  if (!/^[A-Za-z\d_]+$/.test(name)) {
    return;
  }

  // @debt consider toolkit's splitWords
  const words = iterable.join(
    iterable.map(split(name, "_"), (word) => {
      return /[a-z]/.test(word) ? word : toLowerCase(word);
    }),
    "_",
  );

  if (includes(formats, "PascalCase") && /^[A-Z][a-z]/.test(name)) {
    return pascal(words);
  }

  if (includes(formats, "camelCase")) {
    return camel(words);
  }

  if (includes(formats, "PascalCase")) {
    return pascal(words);
  }
}

function isBindingName(name: string) {
  if (!/^[A-Za-z_$][\w$]*$/.test(name)) {
    return false;
  }

  try {
    compileFunction(`"use strict"; async function* binding() { let ${name}; }`);

    return true;
  } catch {
    return false;
  }
}

function fixFormat(
  descriptor: ReportDescriptor,
  context: Rule.RuleContext,
): Rule.ReportFixer | null {
  if (
    !("messageId" in descriptor) ||
    !includes(formatMessages, descriptor.messageId) ||
    descriptor.data === undefined ||
    isNotString(descriptor.data.name) ||
    isNotString(descriptor.data.processedName) ||
    isNotString(descriptor.data.formats)
  ) {
    return null;
  }

  const { sourceCode } = context;

  const node = findReportedNode(sourceCode, descriptor);

  if (node?.type !== "Identifier") {
    return null;
  }

  const { name, processedName, formats } = descriptor.data;

  const parts = split(name, processedName);

  const converted = convertName(processedName, split(formats, ", "));

  if (parts.length !== 2 || converted === undefined) {
    return null;
  }

  const newName = join(parts, converted);

  return isBindingName(newName)
    ? renameVariable(sourceCode, node, newName)
    : null;
}

export const namingConvention = replaceRule(
  "@typescript-eslint/naming-convention",
  [
    {
      selector: ["variable", "function"],
      format: ["camelCase", "PascalCase"],
      leadingUnderscore: "allow",
    },
    {
      selector: "variable",
      filter: {
        regex: "^__.+__$",
        match: true,
      },
      format: ["UPPER_CASE"],
      leadingUnderscore: "requireDouble",
      trailingUnderscore: "requireDouble",
    },
    {
      selector: "variable",
      modifiers: ["destructured"],
      format: null,
    },
    {
      selector: "typeLike",
      format: ["PascalCase"],
    },
  ],
  {
    fix: fixFormat,
  },
);
