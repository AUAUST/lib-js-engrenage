import type { Lit } from "sh-syntax";

import { isArray } from "@auaust/toolkit";
import { some } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { isNode } from "#foundation/shell/utils/isNode.ts";
import { readPlainParameter } from "#foundation/shell/utils/readPlainParameter.ts";

function bindsName(text: string, name: string) {
  return (
    text === name ||
    startsWith(text, `${name}=`) ||
    startsWith(text, `${name}+=`) ||
    startsWith(text, `${name}[`)
  );
}

export function isRebound(value: unknown, name: string, own: Lit): boolean {
  if (isArray(value)) {
    return some(value, (item) => isRebound(item, name, own));
  }

  if (!isNode(value) || value === own) {
    return false;
  }

  if (value.type === "Lit" || value.type === "SglQuoted") {
    return bindsName(value.value, name);
  }

  if (value.type === "ParamExp" && value.param?.value === name) {
    return readPlainParameter(value) === undefined;
  }

  return some(values(value), (child) => isRebound(child, name, own));
}
