import type { ClaudeHost } from "#metalbrain/claude/ports";
import type { HostChecks } from "#metalbrain/runtimes";

/**
 * The checks Claude Code's hook events run over `host`, each loading its code
 * when called; the stop gate is the host's own.
 */
export function createClaudeChecks(
  host: ClaudeHost,
): Omit<HostChecks, "gateStop"> {
  return {
    async startRun(payload, context) {
      const {
        startRun,
      } = await import("#metalbrain/claude/checks/operations/startRun.ts");

      await startRun(payload, context);
    },

    async recordRun(payload, context) {
      const {
        recordRun,
      } = await import("#metalbrain/claude/checks/operations/recordRun.ts");

      await recordRun(host, payload, context);
    },

    async guardToolUse(payload) {
      const {
        guardToolUse,
      } = await import("#metalbrain/claude/checks/operations/guardToolUse.ts");

      return guardToolUse(host, payload);
    },

    async limitOutput(payload) {
      const {
        limitOutput,
      } = await import("#metalbrain/claude/checks/operations/limitOutput.ts");

      return limitOutput(host, payload);
    },

    async lintEdit(payload) {
      const {
        lintEdit,
      } = await import("#metalbrain/claude/checks/operations/lintEdit.ts");

      return lintEdit(host, payload);
    },
  };
}
