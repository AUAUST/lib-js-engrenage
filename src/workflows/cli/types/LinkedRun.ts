/**
 * What a run does in a project recording links: run this copy's program,
 * defer to the linked checkout's executable at `url`, or stop with the
 * `error` naming the fix.
 */
export type LinkedRun =
  | { kind: "run" }
  | { kind: "defer"; url: string }
  | { kind: "blocked"; error: Error };
