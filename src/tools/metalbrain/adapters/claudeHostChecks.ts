import type { HostChecks } from "#metalbrain/runtimes/index.ts";

/**
 * Engrenage's host checks for metalbrain's Claude hook events, each loading its
 * code when called, but the stop gate, which runs the gate above this layer.
 */
export const claudeHostChecks: Omit<HostChecks, "gateStop"> = {
  async startRun(payload, context) {
    const {
      startClaudeRun,
    } = await import("#tools/metalbrain/operations/startClaudeRun.ts");

    await startClaudeRun(payload, context);
  },
  async recordRun(payload, context) {
    const {
      recordClaudeStop,
    } = await import("#tools/metalbrain/operations/recordClaudeStop.ts");

    await recordClaudeStop(payload, context);
  },
  async guardToolUse(payload) {
    const {
      guardClaudeToolUse,
    } = await import("#tools/metalbrain/operations/guardClaudeToolUse.ts");

    return guardClaudeToolUse(payload);
  },
  async limitOutput(payload) {
    const {
      limitClaudeOutput,
    } = await import("#tools/metalbrain/operations/limitClaudeOutput.ts");

    return limitClaudeOutput(payload);
  },
  async lintEdit(payload) {
    const {
      lintClaudeEdit,
    } = await import("#tools/metalbrain/operations/lintClaudeEdit.ts");

    return lintClaudeEdit(payload);
  },
};
