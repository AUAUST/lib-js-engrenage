import { onTestFinished } from "vitest";

import { defineProperty, ownDescriptor } from "@auaust/toolkit/object";

/**
 * Makes the standard input a terminal until the test ends, so prompts open.
 */
export function mockTerminal() {
  const descriptor = ownDescriptor(process.stdin, "isTTY");

  defineProperty(process.stdin, "isTTY", {
    configurable: true,
    value: true,
  });

  onTestFinished(() => {
    if (descriptor === undefined) {
      Reflect.deleteProperty(process.stdin, "isTTY");
    } else {
      defineProperty(process.stdin, "isTTY", descriptor);
    }
  });
}
