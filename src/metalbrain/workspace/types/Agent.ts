declare global {
  namespace Metalbrain {
    /**
     * The agent runtimes a project may prefer, each a key its provider declares.
     */
    interface AgentRuntimes {}
  }
}

/**
 * Name of an agent runtime declared in `Metalbrain.AgentRuntimes`.
 */
export type Agent = keyof Metalbrain.AgentRuntimes;
