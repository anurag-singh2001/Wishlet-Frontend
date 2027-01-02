import { photoColour, type PhotoColour } from "./photo-colour";

const SIDE = 40;

/** Reads the file on this device. Throws when the browser cannot open the picture. */
export async function readPhotoColour(file: Blob): Promise<PhotoColour> {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIDE;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("No canvas");
    context.drawImage(bitmap, 0, 0, SIDE, SIDE);
    return photoColour(context.getImageData(0, 0, SIDE, SIDE).data);
  } finally {
    bitmap.close();
  }
}
