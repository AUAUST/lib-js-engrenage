/**
 * Where an instruction text comes from.
 */
export interface InstructionOrigin {
  /**
   * Package specifier of a shipped text, project path of any other.
   */
  readonly source: string;
  /**
   * Package shipping the text, none for the project's own.
   */
  readonly contributor: string | undefined;
}
