import { AsyncLocalStorage } from "node:async_hooks";

import type { RunContext } from "#nexus/cli/types/RunContext.ts";

export const runContext = new AsyncLocalStorage<RunContext>();
