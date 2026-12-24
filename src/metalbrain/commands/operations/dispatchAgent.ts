import { loadLazy } from "#foundation/modules";
import { createBriefHost } from "#metalbrain/commands/adapters/createBriefHost.ts";
import { checkAgentDispatch } from "#metalbrain/planning";
import {
  createDispatchEnvironment,
  type AgentDispatch,
  type AgentReport,
} from "#metalbrain/runtimes";
import type { ProjectSource } from "#metalbrain/commands/ports";

/**
 * Runs an agent headless in another checkout through the client of the runtime
 * the caller names, after the readiness check a dispatch from this checkout gets,
 * since the run's own hooks see no dispatch.
 */
export async function dispatchAgent(
  source: ProjectSource,
  client: string,
  dispatch: Omit<AgentDispatch, "environment">,
): Promise<AgentReport> {
  const runtimes = await source.loadRuntimes();

  const runtime = runtimes.find(({ name }) => name === client);

  if (runtime === undefined) {
    const names = runtimes.map(({ name }) => name);

    throw new Error(
      `No active extension contributes the ${client} agent runtime; expected one of: ${names.length === 0 ? "none" : names.join(", ")}`,
    );
  }

  const { dispatcher, title = client } = runtime;

  if (dispatcher === undefined) {
    throw new Error(`${title} cannot run agents headless`);
  }

  if ("agent" in dispatch.run) {
    // @debt checks the brief against the caller's issue contract names, while the target checkout's own config may name them differently
    const reason = await checkAgentDispatch(
      createBriefHost(source, dispatch.directory),
      dispatch.run.agent,
      dispatch.brief,
    );

    if (reason !== undefined) {
      throw new Error(reason);
    }
  }

  const run = await loadLazy(dispatcher);

  return run({
    ...dispatch,
    environment: createDispatchEnvironment(process.env, runtimes),
  });
}
