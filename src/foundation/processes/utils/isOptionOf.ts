import { some } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

export function isOptionOf(arg: string, options: readonly string[]): boolean {
  return some(options, (option) => {
    return arg === option || startsWith(arg, `${option}=`);
  });
}
