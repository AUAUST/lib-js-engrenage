/**
 * What measuring a subagent's thoroughness reads of its transcript, whatever
 * the harness writing it.
 */
export interface ThoroughnessTranscript {
  /**
   * The subagent's latest context, in tokens.
   */
  readonly context: number;
  /**
   * Whether entries past byte `offset` hold a caller message, and where they
   * end; nothing for a missing transcript.
   */
  readAppended(
    offset: number,
  ): Promise<
    { readonly hasCallerMessage: boolean; readonly end: number } | undefined
  >;
  readBrief(): Promise<string | undefined>;
}
