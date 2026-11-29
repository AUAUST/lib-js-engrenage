import { isString } from "@auaust/toolkit";

export function isValidDescription(description: unknown): boolean {
  return (
    description === undefined ||
    (isString(description) && !description.includes("*/"))
  );
}
