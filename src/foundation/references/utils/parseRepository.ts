import { repositorySource } from "#foundation/references/constants";

const repositoryPattern = new RegExp(
  String.raw`^(?:(?:(?:git\+)?(?:https?|ssh|git)://(?:[^@/]+@)?)?(?:www\.)?github\.com/|git@github\.com:|github:)?(${repositorySource})/?$`,
);

/**
 * The `<owner>/<repo>` a full repository name, GitHub URL or git remote names;
 * `undefined` for a short name.
 */
export function parseRepository(value: string): string | undefined {
  return repositoryPattern.exec(value.trim())?.[1]?.replace(/\.git$/, "");
}
