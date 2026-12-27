import type { Area } from 'react-easy-crop';

type CropOutputType = 'image/jpeg' | 'image/png';

const FILE_EXTENSIONS: Record<CropOutputType, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
};
const OUTPUT_QUALITY = 0.92;
// JPEG has no transparency; without a fill, transparent areas turn black.
const JPEG_BACKGROUND = 'white';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Failed to load the image.'));
    image.src = src;
  });
}

// Draws the selected area of the image on a canvas and returns it as a file.
// Use a PNG output to keep transparency (e.g. logos).
export async function cropImageToFile(
  src: string,
  area: Area,
  fileName: string,
  outputType: CropOutputType = 'image/jpeg',
): Promise<File> {
  const image = await loadImage(src);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(area.width);
  canvas.height = Math.round(area.height);

  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not supported.');

  if (outputType === 'image/jpeg') {
    context.fillStyle = JPEG_BACKGROUND;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }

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
    canvas.toBlob(resolve, outputType, OUTPUT_QUALITY),
  );
  if (!blob) throw new Error('Failed to crop the image.');

  const baseName = fileName.replace(/\.[^.]+$/, '') || 'photo';
  return new File([blob], `${baseName}.${FILE_EXTENSIONS[outputType]}`, {
    type: outputType,
  });
}
