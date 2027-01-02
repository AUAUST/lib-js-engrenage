import { afterEach, beforeEach, vi } from "vitest";

import { fakeExecutables } from "@auaust/extendo/testing";
import { filter, map } from "@auaust/toolkit/array";
import type {
  ExecutableAnswer,
  ExecutableCall,
} from "@auaust/extendo/executables";

import { runDefinition } from "#tests/helpers/runDefinition.ts";

import engrenage from "#bin/engrenage";

type Message = Awaited<ReturnType<typeof runDefinition>>["messages"][number];

export function useInitProgram() {
  let messages: Message[] = [];

  const respond = vi.fn<(call: ExecutableCall) => ExecutableAnswer>();

  function clearMessages() {
    messages = [];
  }

  beforeEach(() => {
    clearMessages();

    respond.mockReturnValue({});
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  async function run(...args: string[]) {
    const reporter = await fakeExecutables(respond, () => {
      return runDefinition(engrenage, ...args);
    });

    messages.push(...reporter.messages);
  }

  function printed(level?: Message["level"]) {
    return map(
      filter(messages, (message) => {
        return level === undefined || message.level === level;
      }),
      ({ text }) => text,
    );
  }

  return {
    respond,
    run,
    printed,
    clearMessages,
  };
}
