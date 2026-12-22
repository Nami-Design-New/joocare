import type { Area } from 'react-easy-crop';

const OUTPUT_TYPE = 'image/jpeg';
const OUTPUT_QUALITY = 0.92;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Failed to load the image.'));
    image.src = src;
  });
}

// Draws the selected area of the image on a canvas and returns it as a JPEG file.
export async function cropImageToFile(
  src: string,
  area: Area,
  fileName: string,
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
    canvas.toBlob(resolve, OUTPUT_TYPE, OUTPUT_QUALITY),
  );
  if (!blob) throw new Error('Failed to crop the image.');

  const baseName = fileName.replace(/\.[^.]+$/, '') || 'photo';
  return new File([blob], `${baseName}.jpg`, { type: OUTPUT_TYPE });
}
