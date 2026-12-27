import type { Area } from 'react-easy-crop';

export type CropOutputType = 'image/jpeg' | 'image/png';

const OUTPUT_QUALITY = 0.92;
const OUTPUT_EXTENSION: Record<CropOutputType, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Failed to load the image.'));
    image.src = src;
  });
}

// Draws the selected area of the image on a canvas and returns it as a file.
// Use PNG to keep transparency (e.g. logos); JPEG is smaller for photos.
export async function cropImageToFile(
  src: string,
  area: Area,
  fileName: string,
  type: CropOutputType = 'image/jpeg',
): Promise<File> {
  const image = await loadImage(src);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(area.width);
  canvas.height = Math.round(area.height);

  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not supported.');

  context.drawImage(
    image,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    canvas.width,
    canvas.height,
  );

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, type, OUTPUT_QUALITY),
  );
  if (!blob) throw new Error('Failed to crop the image.');

  const baseName = fileName.replace(/\.[^.]+$/, '') || 'photo';
  return new File([blob], `${baseName}.${OUTPUT_EXTENSION[type]}`, { type });
}
