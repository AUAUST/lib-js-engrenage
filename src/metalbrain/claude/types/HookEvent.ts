import type { hookEvents } from "#metalbrain/claude/constants";

/**
 * Agent runtime event a hook runs on.
 */
export type HookEvent = (typeof hookEvents)[number];
