'use client';

import { useEffect, useState } from 'react';
import { applyCvPageBreaks } from '../utils/cv-page-breaks';

// Keeps the CV preview split into A4 pages as it resizes or its content
// (photo, fonts, data) changes. Returns the break positions in px.
export function useCvPageBreaks(element: HTMLElement | null) {
  const [breaks, setBreaks] = useState<number[]>([]);

  useEffect(() => {
    if (!element) return;

    let lastWidth = 0;
    let lastHeight = 0;
    const relayout = () => {
      const next = applyCvPageBreaks(element);
      // Same breaks keep the same array, so re-renders stop here.
      setBreaks((current) =>
        current.length === next.length &&
        current.every((top, index) => top === next[index])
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

  return breaks;
}
