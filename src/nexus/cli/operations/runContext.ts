import { AsyncLocalStorage } from "node:async_hooks";

import type { RunContext } from "#nexus/cli/types";

export const runContext = new AsyncLocalStorage<RunContext>();
