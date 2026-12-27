import { isString } from "@auaust/toolkit";
import { includes } from "@auaust/toolkit/string";

export function isValidDescription(description: unknown): boolean {
  return (
    description === undefined ||
    (isString(description) && !includes(description, "*/"))
  );
}
