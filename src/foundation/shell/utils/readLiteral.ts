import type { ParamExp, WordPart } from "sh-syntax";

import { readPlainParameter } from "#foundation/shell/utils/readPlainParameter.ts";
import { unescapeAnsiC } from "#foundation/shell/utils/unescapeAnsiC.ts";
import { unescapeShell } from "#foundation/shell/utils/unescapeShell.ts";

const unquotedExpansions = /[\s*?[]/;

function readBinding(
  part: ParamExp,
  quoted: boolean,
  bindings: ReadonlyMap<string, string>,
) {
  const name = readPlainParameter(part);
  const value = name === undefined ? undefined : bindings.get(name);

  if (value !== undefined) {
    return quoted || (value !== "" && !unquotedExpansions.test(value))
      ? value
      : undefined;
  }
}

function readPart(
  part: WordPart,
  quoted: boolean,
  bindings: ReadonlyMap<string, string>,
): string | undefined {
  if (part.type === "Lit") {
    return unescapeShell(part.value, quoted ? "quoted" : "unquoted");
  }

  if (part.type === "ParamExp") {
    return readBinding(part, quoted, bindings);
  }

  if (quoted) {
    return;
  }

  if (part.type === "SglQuoted") {
    return part.dollar ? unescapeAnsiC(part.value) : part.value;
  }

  if (part.type === "DblQuoted" && !part.dollar) {
    return readLiteral(part.parts, true, bindings);
  }
}

export function readLiteral(
  parts: readonly WordPart[],
  quoted: boolean,
  bindings: ReadonlyMap<string, string>,
): string | undefined {
  let text = "";

  for (const part of parts) {
    const value = readPart(part, quoted, bindings);

    if (value === undefined) {
      return;
    }

    text += value;
  }

  return text;
}
