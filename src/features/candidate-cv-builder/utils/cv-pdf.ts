'use client';

import type { jsPDF } from 'jspdf';
import { applyCvPageBreaks } from './cv-page-breaks';

// A4 portrait, in millimetres.
const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const PAGE_MARGIN = 10;

// 1x1 transparent image used when a remote image (e.g. the photo) can't be read.
const IMAGE_PLACEHOLDER =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

// The pages are images, so the CV links are added as clickable areas on top.
function addPdfLinks(
  pdf: jsPDF,
  element: HTMLElement,
  contentWidth: number,
  contentHeight: number,
) {
  const container = element.getBoundingClientRect();
  const scale = contentWidth / container.width;

  element.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((link) => {
    const box = link.getBoundingClientRect();
    const top = (box.top - container.top) * scale;
    const page = Math.floor(top / contentHeight);

    pdf.setPage(page + 1);
    pdf.link(
      PAGE_MARGIN + (box.left - container.left) * scale,
      PAGE_MARGIN + top - page * contentHeight,
      box.width * scale,
      box.height * scale,
      { url: link.href },
    );
  });
}

// Renders the CV preview element to an A4 PDF (an image of the preview, split
// across pages when it is taller than one page).
export async function createCvPdf(element: HTMLElement): Promise<Blob> {
  const [{ toJpeg }, { jsPDF }] = await Promise.all([
    import('html-to-image'),
    import('jspdf'),
  ]);

  await document.fonts.ready;
  // Same page layout as the preview, even if it was captured before it ran.
  applyCvPageBreaks(element);
  // JPEG keeps the file well under the upload limit (a PNG of a long CV can
  // pass 10 MB). PDF pages are white; the preview element has no background.
  const image = await toJpeg(element, {
    pixelRatio: 2,
    quality: 0.85,
    cacheBust: true,
    backgroundColor: 'white',
    imagePlaceholder: IMAGE_PLACEHOLDER,
  });

  const pdf = new jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait',
    compress: true,
  });
  const contentWidth = PAGE_WIDTH - PAGE_MARGIN * 2;
  const contentHeight = PAGE_HEIGHT - PAGE_MARGIN * 2;
  const imageHeight =
    (element.offsetHeight / element.offsetWidth) * contentWidth;
  const pageCount = Math.max(1, Math.ceil(imageHeight / contentHeight));

  for (let page = 0; page < pageCount; page++) {
    if (page > 0) pdf.addPage();
    pdf.addImage(
      image,
      'JPEG',
      PAGE_MARGIN,
      PAGE_MARGIN - page * contentHeight,
      contentWidth,
      imageHeight,
    );
    // Hide the parts of the image that fall in the top/bottom margins, so a
    // slice is never repeated on the next page.
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, PAGE_WIDTH, PAGE_MARGIN, 'F');
    pdf.rect(0, PAGE_HEIGHT - PAGE_MARGIN, PAGE_WIDTH, PAGE_MARGIN, 'F');
  }

  addPdfLinks(pdf, element, contentWidth, contentHeight);

  return pdf.output('blob');
}

// Downloads a generated file under the given name.
export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
