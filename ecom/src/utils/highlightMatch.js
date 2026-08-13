/**
 * Splits `text` around the first case-insensitive match of `query` so the
 * caller can render the matched part with a highlight (e.g. <mark>).
 * Returns an array of { text, match } chunks.
 */
export function highlightMatch(text, query) {
  if (!query) return [{ text, match: false }];

  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const index = lowerText.indexOf(lowerQuery);

  if (index === -1) return [{ text, match: false }];

  return [
    { text: text.slice(0, index), match: false },
    { text: text.slice(index, index + query.length), match: true },
    { text: text.slice(index + query.length), match: false },
  ].filter((chunk) => chunk.text !== "");
}
