const BLOCK_END = /<\/(p|h[1-6]|li|ul|ol|div)>/gi;

// Plain-text preview of AI-generated HTML (one line per block, no markup).
export function htmlToText(html: string) {
  const withBreaks = html
    .replace(BLOCK_END, '$&\n')
    .replace(/<br\s*\/?>/gi, '\n');
  const doc = new DOMParser().parseFromString(withBreaks, 'text/html');

  return (doc.body.textContent ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');
}
