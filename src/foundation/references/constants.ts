export const newDraftPrefix = "new-";

export const numberSource = String.raw`[1-9]\d*`;

export const repositorySource = String.raw`[A-Za-z\d](?:[A-Za-z\d_-]*[A-Za-z\d])?/[\w.-]+`;

/**
 * Matches `<owner>/<repo>#<n>`, capturing the repository and the number.
 */
export const qualifiedIssueSource = `(${repositorySource})#(${numberSource})`;

/**
 * Matches an issue's GitHub URL, capturing the repository and the number.
 */
export const issueUrlSource = String.raw`https?://(?:www\.)?github\.com/(${repositorySource})/(?:issues|pull)/(${numberSource})`;

/**
 * Matches a keyword relating a commit to an issue, in lowercase: GitHub's closing
 * ones as the group `closes`, `toward` and `towards` as the group `towards`.
 */
export const commitKeywordSource = "(?:(?<closes>close[sd]?|fix(?:e[sd])?|resolve[sd]?)|(?<towards>towards?))";
