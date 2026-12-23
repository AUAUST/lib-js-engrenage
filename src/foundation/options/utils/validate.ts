import {
  safeParse,
  summarize,
  type BaseIssue,
  type GenericSchema,
  type InferOutput,
  type IssuePathItem,
} from "valibot";

function expandUnionIssue(issue: BaseIssue<unknown>): BaseIssue<unknown>[] {
  const branchIssues: BaseIssue<unknown>[] = [];

  for (const nested of issue.issues ?? []) {
    if (nested.path === undefined) {
      if (nested.issues !== undefined) {
        branchIssues.push(...expandUnionIssue({ ...nested, path: issue.path }));
      }

      continue;
    }

    const path: [IssuePathItem, ...IssuePathItem[]] = issue.path === undefined
      ? nested.path
      : [...issue.path, ...nested.path];

    branchIssues.push(
      ...expandUnionIssue({
        ...nested,
        path,
      }),
    );
  }

  return branchIssues.length === 0 ? [issue] : branchIssues;
}

function readKeys(issue: BaseIssue<unknown>): readonly string[] {
  return (issue.path ?? []).map(({ key }) => String(key));
}

/**
 * Issues name `subject`, plus the source `locate` returns for each issue's path,
 * empty for the input itself.
 *
 * @throws Listing every issue, when `schema` rejects `input`.
 */
export function validate<Schema extends GenericSchema>(
  schema: Schema,
  input: unknown,
  subject: string,
  locate?: (path: readonly string[]) => string | undefined,
): InferOutput<Schema> {
  const result = safeParse(schema, input);

  if (!result.success) {
    const [issue, ...issues] = result.issues;

    const [
      first = issue,
      ...others
    ] = [issue, ...issues].flatMap(expandUnionIssue).map((described) => {
      const source = locate?.(readKeys(described));

      return source === undefined
        ? described
        : { ...described, message: `${described.message}, set by ${source}` };
    });

    throw new Error(`Invalid ${subject}:\n${summarize([first, ...others])}`);
  }

  return result.output;
}
