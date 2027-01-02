import { find } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";

import type { Prompter } from "#project/steps";

export function answerSelect(
  question: string,
  answer: string,
): Prompter["select"] {
  return (message, values, initial) => {
    const chosen = find(values, (value) => value === answer);

    return toPromise(
      message === question && chosen !== undefined ? chosen : initial,
    );
  };
}
