/**
 * What a run does in a project recording links: run this copy's program after
 * `warnings`, defer to the checkout's executable at `url`, or stop with `error`.
 */
export type LinkedRun =
  | { kind: "run"; warnings: readonly string[] }
  | { kind: "defer"; url: string }
  | { kind: "blocked"; error: Error };
