'use client';

import { useEffect, useState } from 'react';
import { applyCvPageBreaks, CV_PAGE_RATIO } from '../utils/cv-page-breaks';

export type CvPageLayout = {
  /** Height of one A4 page of the preview, in px. */
  pageHeight: number;
  /** Full height of the CV, in px. */
  contentHeight: number;
  pageCount: number;
};

const EMPTY_LAYOUT: CvPageLayout = {
  pageHeight: 0,
  contentHeight: 0,
  pageCount: 1,
};

// Keeps the CV preview split into A4 pages as it resizes or its content
// (photo, fonts, data) changes.
export function useCvPageBreaks(element: HTMLElement | null) {
  const [layout, setLayout] = useState<CvPageLayout>(EMPTY_LAYOUT);

  useEffect(() => {
    if (!element) return;

    let lastWidth = 0;
    let lastHeight = 0;
    const relayout = () => {
      const breaks = applyCvPageBreaks(element);
      const next: CvPageLayout = {
        pageHeight: element.clientWidth * CV_PAGE_RATIO,
        contentHeight: element.scrollHeight,
        pageCount: breaks.length + 1,
      };
      // The same layout keeps the same object, so re-renders stop here.
      setLayout((current) =>
        current.pageHeight === next.pageHeight &&
        current.contentHeight === next.contentHeight &&
        current.pageCount === next.pageCount
          ? current
          : next,
      );
      lastWidth = element.clientWidth;
      lastHeight = element.scrollHeight;
    };
    // Size changes: skips the resize the layout itself just caused.
    const onResize = () => {
      if (
        element.clientWidth !== lastWidth ||
        element.scrollHeight !== lastHeight
      ) {
        relayout();
      }
    };

    relayout();
    void document.fonts.ready.then(relayout);
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(element);
    // Content changes can move blocks in the shorter column without changing
    // the CV height. The layout only edits styles, which this ignores.
    const mutationObserver = new MutationObserver(relayout);
    mutationObserver.observe(element, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [element]);

  return layout;
}
