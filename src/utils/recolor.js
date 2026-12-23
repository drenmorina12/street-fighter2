const recoloredImages = new Map(); // By their colors, for each image

// The bytes of a pixel are red, green, blue, alpha, read as one number
const toPixel = (color) =>
  (0xff000000 |
    ((color & 0xff) << 16) |
    (color & 0xff00) |
    ((color >> 16) & 0xff)) >>>
  0;

async function recolorImage(image, colors) {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = new Uint32Array(imageData.data.buffer);
  const swaps = new Map(
    colors.map(([from, to]) => [toPixel(from), toPixel(to)])
  );

  for (let i = 0; i < pixels.length; i++) {
    if (pixels[i] !== 0 && swaps.has(pixels[i])) {
      pixels[i] = swaps.get(pixels[i]);
    }
  }

  return createImageBitmap(imageData);
}

// The sprites or portraits of a fighter in their second costume, for when both
// players pick the same one. Takes a moment, so it's only done once
export function getSecondCostume({ image, secondCostume }) {
  if (!recoloredImages.has(image)) {
    recoloredImages.set(image, new Map());
  }

  const costumes = recoloredImages.get(image);
  if (!costumes.has(secondCostume)) {
    costumes.set(secondCostume, recolorImage(image, secondCostume));
  }

  return costumes.get(secondCostume);
}
