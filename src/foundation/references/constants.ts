export const newDraftPrefix = "new-";

export const numberSource = String.raw`[1-9]\d*`;

export const repositorySource = String.raw`[A-Za-z\d](?:[A-Za-z\d_-]*[A-Za-z\d])?/[\w.-]+`;

/**
 * Matches `<owner>/<repo>#<n>`, capturing the repository and the number.
 */
export const qualifiedIssueSource = `(${repositorySource})#(${numberSource})`;

/**
 * Matches `#<n>` or `<owner>/<repo>#<n>`, the forms GitHub reads after a closing
 * keyword, capturing nothing; parse the whole match.
 */
export const closableIssueSource = String.raw`(?:${repositorySource})?#${numberSource}\b`;

/**
 * Matches an issue's GitHub URL, capturing the repository and the number.
 */
export const issueUrlSource = String.raw`https?://(?:www\.)?github\.com/(${repositorySource})/(?:issues|pull)/(${numberSource})`;

/**
 * Matches each reference in running text, which takes only the forms with a
 * marker: `#<n>`, `<owner>/<repo>#<n>`, the GitHub URL and `#{<stem>}`, a URL
 * that is a link's destination aside, braces matching malformed stems too. Parse
 * each whole match, whose captures belong to the sources above.
 */
export const textReferenceSource = String.raw`(?<![\w/.&-]|\]\(<?|<|\]:[ \t]*)(?:${issueUrlSource}|${qualifiedIssueSource})(?![\w#/-])|(?<![\w/&])#${numberSource}\b|#\{[^{}\s]*\}`;
