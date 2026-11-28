const plainWord = /^[\w./:@%+,-]+$/u;

/**
 * Quotes `word` for any POSIX shell: as written when no character is special,
 * otherwise in single quotes, each inner single quote written `'\''`.
 */
export function quoteShellWord(word: string): string {
  return plainWord.test(word) ? word : `'${word.replaceAll("'", "'\\''")}'`;
}
