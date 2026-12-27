import {
  cancel,
  confirm as confirmPrompt,
  isCancel,
  multiselect as multiselectPrompt,
  select as selectPrompt,
  text as textPrompt,
} from "@clack/prompts";

import { filter, find, includes, map } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";
import { trim } from "@auaust/toolkit/string";

import type { Prompter } from "#project/steps";

function abort(): never {
  cancel("Cancelled, nothing was written.");

  process.exit(130);
}

function requireValue(value: string | undefined): string | undefined {
  return value === undefined || trim(value) === ""
    ? "Enter a value"
    : undefined;
}

export function createPrompter({ yes }: { yes: boolean }): Prompter {
  if (!yes && !process.stdin.isTTY) {
    throw new Error(
      "This needs an interactive terminal; pass --yes to accept every question",
    );
  }

  async function confirm(message: string, initial = true): Promise<boolean> {
    if (yes) {
      return initial;
    }

    const answer = await confirmPrompt({
      message,
      initialValue: initial,
    });

    if (isCancel(answer)) {
      abort();
    }

    return answer;
  }

  async function select<Value extends string>(
    message: string,
    values: readonly Value[],
    initial: Value,
  ): Promise<Value> {
    if (yes) {
      return initial;
    }

    const options = map(values, (value): { value: string } => {
      return {
        value,
      };
    });

    const answer = await selectPrompt({
      message,
      options,
      initialValue: initial,
    });

    if (isCancel(answer)) {
      abort();
    }

    const chosen = find(values, (value) => value === answer);

    if (chosen === undefined) {
      throw new Error(`${answer} is not one of the offered choices`);
    }

    return chosen;
  }

  async function text(message: string, initial: string): Promise<string> {
    if (yes) {
      return initial;
    }

    const answer = await textPrompt({
      message,
      initialValue: initial,
      validate: requireValue,
    });

    if (isCancel(answer)) {
      abort();
    }

    return trim(answer);
  }

  async function multiselect<Value extends string>(
    message: string,
    values: readonly Value[],
    initial: readonly Value[] = [],
  ): Promise<Value[]> {
    if (yes) {
      return [...initial];
    }

    const answer = await multiselectPrompt({
      message,
      options: map(values, (value): { value: string } => {
        return {
          value,
        };
      }),
      initialValues: [...initial],
      required: false,
    });

    if (isCancel(answer)) {
      abort();
    }

    return filter(values, (value) => includes(answer, value));
  }

  return freeze({
    multiselect,
    confirm,
    select,
    text,
  });
}
