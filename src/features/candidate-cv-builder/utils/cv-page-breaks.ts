// Page height relative to page width, for the area the CV PDF fills on each A4
// page (210 x 297 mm minus a 10 mm margin on every side). See cv-pdf.ts.
export const CV_PAGE_RATIO = (297 - 20) / (210 - 20);

// Marks the blocks that must not be split across two pages. A heading
// ("heading") also moves when too little room is left under it.
export const CV_KEEP_ATTRIBUTE = 'data-cv-keep';
// Marks the page separators drawn in the preview (left out of the PDF).
export const CV_PAGE_BREAK_ATTRIBUTE = 'data-cv-page-break';

// Space kept free above and below each page break, in px. The preview's gap
// between pages covers half of it, so each page keeps the rest as padding.
export const CV_PAGE_BREAK_GAP = 48;
const BREAK_GAP = CV_PAGE_BREAK_GAP;
// Room a heading needs under it before the page ends, in px.
const HEADING_FOLLOW_ROOM = 64;

function relativeBox(element: HTMLElement, containerTop: number) {
  const rect = element.getBoundingClientRect();
  return { top: rect.top - containerTop, bottom: rect.bottom - containerTop };
}

// Pushes each block that would be cut by a page break to the next page, and
// returns the break positions (px from the top of the container).
export function applyCvPageBreaks(container: HTMLElement): number[] {
  const blocks = Array.from(
    container.querySelectorAll<HTMLElement>(`[${CV_KEEP_ATTRIBUTE}]`),
    // A block inside another one moves with it.
  ).filter((block) => !block.parentElement?.closest(`[${CV_KEEP_ATTRIBUTE}]`));

  blocks.forEach((block) => block.style.removeProperty('margin-top'));

  const pageHeight = container.clientWidth * CV_PAGE_RATIO;
  if (!pageHeight) return [];

  // Document order: a push only moves blocks that come after it.
  for (const block of blocks) {
    const containerTop = container.getBoundingClientRect().top;
    const { top, bottom } = relativeBox(block, containerTop);
    const height = bottom - top;
    if (height >= pageHeight - BREAK_GAP * 2) continue;

    const boundary = (Math.floor(top / pageHeight) + 1) * pageHeight;
    const reserve =
      block.getAttribute(CV_KEEP_ATTRIBUTE) === 'heading'
        ? HEADING_FOLLOW_ROOM
        : 0;
    if (bottom + reserve <= boundary - BREAK_GAP) continue;

    const margin = parseFloat(getComputedStyle(block).marginTop) || 0;
    block.style.marginTop = `${margin + boundary + BREAK_GAP - top}px`;
  }

  const pageCount = Math.max(1, Math.ceil(container.scrollHeight / pageHeight));
  return Array.from(
    { length: pageCount - 1 },
    (_, index) => (index + 1) * pageHeight,
  );
}
