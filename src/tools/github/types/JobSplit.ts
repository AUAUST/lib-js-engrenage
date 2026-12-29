/**
 * How a workflow splits its checks into jobs: the number of `testShards`, and
 * whether linting takes a job of its own.
 */
export interface JobSplit {
  readonly testShards: number;
  readonly lintJob: boolean;
}
