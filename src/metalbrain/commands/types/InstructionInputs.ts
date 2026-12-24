import type { SourceOption } from "#metalbrain/commands/types/SourceOption.ts";
import type { FragmentSources } from "#metalbrain/facts";
import type { Filesystem } from "#metalbrain/files";
import type {
  FragmentRenderer,
  InstructionRegistry,
} from "#metalbrain/instructions";
import type {
  AgentRuntime,
  HookRoots,
  ResolvedAgents,
} from "#metalbrain/runtimes";
import type { Workspace } from "#metalbrain/workspace";

/**
 * What installing a project's rules and skills reads.
 */
export interface InstructionInputs {
  readonly workspace: Workspace;
  readonly filesystem: Filesystem;
  readonly agents: ResolvedAgents;
  readonly fragments: FragmentSources;
  readonly instructions: InstructionRegistry;
  readonly renderer: FragmentRenderer;
  readonly runtimes: readonly AgentRuntime[];
  readonly roots: HookRoots;
  /**
   * The host's command applying a changed option to the instruction files.
   */
  readonly syncCommand: string;
  /**
   * Where the project sets the option `name`, as messages say it.
   */
  describeOption(name: SourceOption): string;
}
